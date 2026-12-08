# Crônicas do Absurdo

Um RPG textual de mesa com ritmo de **jogo de cartas**, progressão crescente desde o **Nível 0**, exploração em **mapa procedural com retorno (5x5 até 25x25)**, **sobrevivência**, **Árvore Genealógica** e **Modo Vida Comum** — 100% offline e sem dependências externas.

## Principais Recursos

- **Início Crescente (Nível 0)**: todo personagem começa de mãos vazias — sem classe, sem ouro e sem equipamento. Ao explorar e fazer escolhas, acumula itens, afinidades e desperta sua primeira vocação no Nível 1 (**Guerreiro, Ladino, Clérigo, Mago, Patrulheiro ou Bardo**).
- **Mapa Crescente com Retorno (Backtracking)**:
  - Nível 0–5: `5x5`
  - Nível 6–10: `10x10`
  - Nível 11–15: `15x15`
  - Nível 16–19: `20x20`
  - Nível 20+: `25x25`
  - Inclui **esboço arquitetônico em SVG** da sala atual com as portas reais abertas (N/S/L/O) e navegação por clique ou **WASD / Setas**.
- **Tochas & Escuridão em Cavernas**: ambientes subterrâneos ficam no breu absoluto até você encontrar/comprar e acender uma tocha.
- **Sobrevivência & Magias Preparadas**: controle de **idade/velhice por andar**, **doenças**, **saciedade (rações)**, **descanso/acampamento** e **preparação de slots de magia** para classes conjuradoras.
- **Cartas Físicas & Dado d20 Animado**: escolhas em formato de baralho impresso, bandeja com dado d20 animado para cada rolagem e um leitor **"História desenhada pelas suas escolhas"** que conecta decisões passadas às cenas futuras e ao guardião final.
- **Modo Pessoa Normal (Vida Comum até a Morte)**: viva como morador da vila (Ferreiro, Taverneiro, Escriba ou Mercador), envelhecendo ano a ano, **absorvendo perícias com o tempo**, formando família — ou entrando na **Taverna da Fronteira** a qualquer momento para firmar um vínculo e partir para a luta.
- **Árvore Genealógica, Prólogo em `.TXT` & Ranking**: ao morrer (por batalha, doença, fome ou velhice), o jogo gera automaticamente um **Prólogo de Vida** exportável em `.TXT`, permite continuar com um herdeiro na Árvore Genealógica e registra pontuações no **Ranking** (*Os que Mais Morreram* e *Maior Família no Modo Pessoa Normal*).

## Como Jogar

### 1. Direto no navegador (Offline)
Basta abrir o arquivo `index.html` com dois cliques no navegador.

### 2. Em rede local (Wi-Fi com Ranking compartilhado)
Requer [Node.js](https://nodejs.org/):

```bash
node server.js
```

Acesse `http://localhost:3000` no seu computador ou use o endereço IP exibido no terminal para jogar em outros dispositivos no mesmo Wi-Fi.

### 3. Publicar online (GitHub Pages)
1. Suba este repositório para o GitHub.
2. Acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha a branch `main` (`/ (root)`) e salve.
