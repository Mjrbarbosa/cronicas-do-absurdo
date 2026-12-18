/* ==========================================================================
   CRÔNICAS 3.5 — Gerador Procedural de Mapa Dinâmico (5x5 até 25x25)
   ========================================================================== */

(function (global) {
  'use strict';

  const DIRS = [
    { key: 'N', dx: 0, dy: -1, opp: 'S', label: 'Norte' },
    { key: 'S', dx: 0, dy: 1, opp: 'N', label: 'Sul' },
    { key: 'L', dx: 1, dy: 0, opp: 'O', label: 'Leste' },
    { key: 'O', dx: -1, dy: 0, opp: 'L', label: 'Oeste' }
  ];

  function getMapSizeForLevel(level) {
    const lvl = Number(level) || 0;
    if (lvl >= 20) return 25;
    if (lvl >= 16) return 20;
    if (lvl >= 11) return 15;
    if (lvl >= 6) return 10;
    return 5;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function inBounds(x, y, size) {
    return x >= 0 && x < size && y >= 0 && y < size;
  }

  function generateMap(theme, level) {
    const size = getMapSizeForLevel(level);
    const grid = [];

    for (let y = 0; y < size; y++) {
      const row = [];
      for (let x = 0; x < size; x++) {
        row.push({
          x,
          y,
          id: `${x},${y}`,
          exits: { N: false, S: false, L: false, O: false },
          visited: false,
          cleared: false,
          seen: false,
          type: 'normal',
          roomTitle: '',
          roomFlavor: '',
          resolvedSummary: '',
          visitCount: 0,
          distanceFromStart: 0
        });
      }
      grid.push(row);
    }

    // Todo início de jornada começa cravado no Centro-Sul, entrando rumo ao Norte
    const startX = Math.floor(size / 2);
    const startY = size - 1;
    const hasRouteStages = Array.isArray(theme.routeStages) && theme.routeStages.length > 0;
    const minNeededDist = hasRouteStages ? theme.routeStages.length : 1;

    function buildDfsTree() {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          grid[y][x].exits = { N: false, S: false, L: false, O: false };
          grid[y][x].distanceFromStart = 0;
        }
      }
      const visitedGen = new Set([`${startX},${startY}`]);
      const stack = [{ x: startX, y: startY }];

      // Garante abertura inicial para o Norte a partir da Entrada Sul
      if (size > 1) {
        grid[startY][startX].exits.N = true;
        grid[startY - 1][startX].exits.S = true;
        visitedGen.add(`${startX},${startY - 1}`);
        stack.push({ x: startX, y: startY - 1 });
      }

      while (stack.length > 0) {
        const cur = stack[stack.length - 1];
        const neighbors = [];

        for (const d of shuffle(DIRS)) {
          const nx = cur.x + d.dx;
          const ny = cur.y + d.dy;
          if (inBounds(nx, ny, size) && !visitedGen.has(`${nx},${ny}`)) {
            neighbors.push({ d, nx, ny });
          }
        }

        if (neighbors.length > 0) {
          const chosen = neighbors[0];
          grid[cur.y][cur.x].exits[chosen.d.key] = true;
          grid[chosen.ny][chosen.nx].exits[chosen.d.opp] = true;
          visitedGen.add(`${chosen.nx},${chosen.ny}`);
          stack.push({ x: chosen.nx, y: chosen.ny });
        } else {
          stack.pop();
        }
      }
    }

    function computeBfsDistances() {
      const queue = [{ x: startX, y: startY, dist: 0 }];
      const seenBfs = new Set([`${startX},${startY}`]);
      let far = { x: startX, y: startY, dist: 0 };

      while (queue.length > 0) {
        const cur = queue.shift();
        grid[cur.y][cur.x].distanceFromStart = cur.dist;
        if (cur.dist > far.dist) {
          far = cur;
        }
        for (const d of DIRS) {
          if (grid[cur.y][cur.x].exits[d.key]) {
            const nx = cur.x + d.dx;
            const ny = cur.y + d.dy;
            const key = `${nx},${ny}`;
            if (!seenBfs.has(key)) {
              seenBfs.add(key);
              queue.push({ x: nx, y: ny, dist: cur.dist + 1 });
            }
          }
        }
      }
      return far;
    }

    // Garante que rotas sequenciais (ex: Estrada -> Floresta -> Cais -> Navio -> Ilha) tenham distância suficiente sem pular etapas!
    let farthest = { x: startX, y: startY, dist: 0 };
    for (let attempt = 0; attempt < 15; attempt++) {
      buildDfsTree();
      farthest = computeBfsDistances();
      if (farthest.dist >= minNeededDist) break;
    }

    if (!hasRouteStages) {
      // Sem etapas sequenciais: adiciona ciclos livres proporcionais ao tamanho do mapa
      let extraLoops = Math.round(size * size * 0.34);
      let maxAttempts = extraLoops * 5;
      while (extraLoops > 0 && maxAttempts > 0) {
        maxAttempts--;
        const rx = Math.floor(Math.random() * size);
        const ry = Math.floor(Math.random() * size);
        const d = DIRS[Math.floor(Math.random() * DIRS.length)];
        const nx = rx + d.dx;
        const ny = ry + d.dy;
        if (inBounds(nx, ny, size) && !grid[ry][rx].exits[d.key]) {
          grid[ry][rx].exits[d.key] = true;
          grid[ny][nx].exits[d.opp] = true;
          extraLoops--;
        }
      }
      farthest = computeBfsDistances();
    }

    // Distribui tipos de salas proporcionalmente para qualquer tamanho (25 até 625 salas)
    const allCells = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if ((x === startX && y === startY) || (x === farthest.x && y === farthest.y)) continue;
        allCells.push(grid[y][x]);
      }
    }

    const shuffledCells = shuffle(allCells);
    const typePattern = [
      'combat', 'combat', 'combat', 'combat', 'combat', 'combat', 'combat',
      'story', 'story', 'story', 'story', 'story', 'story', 'story',
      'trap', 'trap', 'trap',
      'shrine', 'shrine', 'shrine',
      'merchant', 'merchant',
      'echo'
    ];

    shuffledCells.forEach((cell, idx) => {
      cell.type = typePattern[idx % typePattern.length];
    });

    // Se o tema possui etapas narrativas sequenciais (ex: Estrada -> Floresta -> Cais -> Navio -> Ilha -> Retorno Calmo)
    if (hasRouteStages && farthest.dist > 0) {
      const stages = theme.routeStages;
      const maxDist = Math.max(1, farthest.dist);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const cell = grid[y][x];
          if ((x === startX && y === startY) || (x === farthest.x && y === farthest.y)) continue;
          const ratio = Math.min(0.999, Math.max(0, cell.distanceFromStart / maxDist));
          const stageIdx = Math.min(stages.length - 1, Math.floor(ratio * stages.length));
          const stg = stages[stageIdx];
          if (stg) {
            cell.stageIdx = stageIdx;
            cell.roomTitle = stg.title;
            cell.roomFlavor = stg.flavor;
            cell.stageBiome = stg.biome || theme.biome;
            cell.noCombat = Boolean(stg.noCombat);
            // Na etapa de retorno calmo ao navio, remove combates aleatórios (mantendo apenas o Boss final!)
            if (cell.noCombat && cell.type === 'combat') {
              cell.type = ((x + y) % 2 === 0) ? 'story' : 'shrine';
            }
          }
        }
      }
      grid[startY][startX].stageIdx = 0;
      grid[farthest.y][farthest.x].stageIdx = stages.length - 1;

      // Adiciona ciclos APENAS entre salas da MESMA etapa/bioma (nunca conecta Navio direto à Floresta ou Estrada!)
      let stageLoops = Math.round(size * size * 0.25);
      let loopTries = stageLoops * 6;
      while (stageLoops > 0 && loopTries > 0) {
        loopTries--;
        const rx = Math.floor(Math.random() * size);
        const ry = Math.floor(Math.random() * size);
        const d = DIRS[Math.floor(Math.random() * DIRS.length)];
        const nx = rx + d.dx;
        const ny = ry + d.dy;
        if (
          inBounds(nx, ny, size) &&
          !grid[ry][rx].exits[d.key] &&
          grid[ry][rx].stageIdx === grid[ny][nx].stageIdx
        ) {
          grid[ry][rx].exits[d.key] = true;
          grid[ny][nx].exits[d.opp] = true;
          stageLoops--;
        }
      }
    }

    const startCell = grid[startY][startX];
    startCell.type = 'start';
    startCell.visited = true;
    startCell.seen = true;
    startCell.cleared = true;
    startCell.visitCount = 1;
    startCell.roomTitle = theme.startRoomTitle;
    startCell.roomFlavor = theme.startRoomFlavor;
    if (Array.isArray(theme.routeStages) && theme.routeStages[0]) {
      startCell.stageBiome = theme.routeStages[0].biome || theme.biome;
    }

    const bossCell = grid[farthest.y][farthest.x];
    bossCell.type = 'boss';
    bossCell.roomTitle = theme.bossRoomTitle;
    bossCell.roomFlavor = theme.bossRoomFlavor;
    bossCell.stageBiome = theme.biome;

    revealAdjacent(grid, startX, startY, size);

    return {
      size,
      grid,
      start: { x: startX, y: startY },
      boss: { x: farthest.x, y: farthest.y },
      playerPos: { x: startX, y: startY },
      pathHistory: [{ x: startX, y: startY }]
    };
  }

  function revealAdjacent(grid, x, y, size) {
    const cell = grid[y][x];
    for (const d of DIRS) {
      if (cell.exits[d.key]) {
        const nx = x + d.dx;
        const ny = y + d.dy;
        if (inBounds(nx, ny, size)) {
          grid[ny][nx].seen = true;
        }
      }
    }
  }

  function canMove(map, dirKey) {
    const { x, y } = map.playerPos;
    const cell = map.grid[y][x];
    return Boolean(cell.exits[dirKey]);
  }

  function movePlayer(map, dirKey) {
    const d = DIRS.find(item => item.key === dirKey);
    if (!d) return null;
    const { x, y } = map.playerPos;
    const current = map.grid[y][x];
    if (!current.exits[dirKey]) return null;

    const nx = x + d.dx;
    const ny = y + d.dy;
    const target = map.grid[ny][nx];
    const wasVisited = target.visited;

    map.playerPos = { x: nx, y: ny };
    map.pathHistory.push({ x: nx, y: ny });
    target.visited = true;
    target.seen = true;
    target.visitCount += 1;
    revealAdjacent(map.grid, nx, ny, map.size);

    return {
      cell: target,
      wasVisited,
      direction: d.label
    };
  }

  function getAdjacentDirection(map, targetX, targetY) {
    const { x, y } = map.playerPos;
    const dx = targetX - x;
    const dy = targetY - y;
    const d = DIRS.find(item => item.dx === dx && item.dy === dy);
    if (!d) return null;
    return map.grid[y][x].exits[d.key] ? d.key : null;
  }

  global.MapEngine = {
    DIRS,
    getMapSizeForLevel,
    generateMap,
    canMove,
    movePlayer,
    getAdjacentDirection
  };
})(window);
