/* ==========================================================================
   CRÔNICAS 3.5 — Banco Narrativo Procedural, Cartas de Evento e Vida Comum
   ========================================================================== */

(function (global) {
  'use strict';

  // Capítulos Lineares da Campanha (cada capítulo acontece em um Bioma distinto!)
  const CAMPAIGN_CHAPTERS = [
    {
      chapter: 1,
      id: 'cap1_estrada',
      title: 'Cap. I — Estradas da Fronteira',
      biome: 'estrada',
      isDark: false,
      hook: 'Caravanas que abastecem a Vila de Pedralva estão sendo interceptadas na Estrada Real. Siga os rastros a céu aberto até o acampamento do líder dos saqueadores.',
      startRoomTitle: 'Marco da Estrada Real',
      startRoomFlavor: 'A estrada de terra batida corta planícies douradas sob o céu aberto. Ao longe, fumaça fina sobe de uma colina.',
      bossRoomTitle: 'Ponte dos Salteadores',
      bossRoomFlavor: 'Uma velha ponte de pedra cruza o ribeirão seco. Carroças tombadas formam uma barricada defendida pelo comandante do bando.',
      bossRelic: { name: 'Fivela do Mensageiro', type: 'armor', desc: '+1 na CA por agilidade nas estradas.' },
      routeStages: [
        { title: 'Portão da Vila & Marco Inicial', biome: 'estrada', flavor: 'A estrada de terra batida parte da vila sob o céu aberto, marcada por rastros recentes de rodas.' },
        { title: 'Estrada Real da Fronteira', biome: 'estrada', flavor: 'Colinas douradas acompanham o caminho real enquanto o vento dobra o capim alto.' },
        { title: 'Bosque à Beira da Estrada', biome: 'floresta', flavor: 'Árvores fechadas invadem as margens da estrada, criando esconderijos perfeitos para emboscadas.' },
        { title: 'Estalagem Abandonada', biome: 'forte', flavor: 'Uma antiga estalagem de pedra com portões arrombados guarda vestígios de viajantes apressados.' },
        { title: 'Colina das Carroças Queimadas', biome: 'estrada', flavor: 'Destroços fumegantes de uma caravana bloqueiam metade da subida poeirenta.' },
        { title: 'Acampamento dos Batedores', biome: 'estrada', flavor: 'Fogueiras recém-apagadas e tendas improvisadas mostram que o bando está logo adiante.' },
        { title: 'Trilha Silenciosa da Neblina', biome: 'estrada', noCombat: true, flavor: 'A neblina baixa traz um silêncio tenso antes da ponte — momento de recuperar o fôlego para o chefe.' }
      ],
      roomPrefixes: ['Estrada', 'Encruzilhada', 'Colina', 'Acampamento', 'Ponte', 'Campina'],
      roomSuffixes: ['dos Carroceiros', 'do Vento Norte', 'das Pedras Brancas', 'do Riacho', 'dos Marcos Antigos', 'da Neblina Baixa'],
      atmospheres: [
        'O vento dobra o capim alto nas margens da estrada de terra.',
        'Marcas recentes de rodas de carroça seguem rumo ao norte.',
        'Corvos sobrevoam uma árvore solitária à beira do caminho.',
        'O sol atravessa nuvens rápidas iluminando pedras cobertas de líquen.'
      ]
    },
    {
      chapter: 2,
      id: 'cap2_floresta',
      title: 'Cap. II — A Mata das Brumas',
      biome: 'floresta',
      isDark: false,
      hook: 'As cartas encontradas na estrada apontam para uma força antiga despertando no fundo da Floresta de Espinhonegro. Atravesse as trilhas fechadas até o coração da mata.',
      startRoomTitle: 'Clareira dos Marcos de Pedra',
      startRoomFlavor: 'Três monólitos cobertos de musgo marcam a entrada da mata fechada. A névoa densa se abre em trilhas estreitas diante de você.',
      bossRoomTitle: 'Coração da Árvore-Sombra',
      bossRoomFlavor: 'Raízes colossais formam uma catedral natural sob a copa fechada. No centro, o guardião da mata ergue-se entre as brumas.',
      bossRelic: { name: 'Lâmina de Espinho-Prata', type: 'weapon', desc: '+1 em jogadas de ataque e dano.' },
      routeStages: [
        { title: 'Estrada de Terra até a Mata', biome: 'estrada', flavor: 'A estrada estreita termina diante da parede verde-escura da Floresta de Espinhonegro.' },
        { title: 'Orla de Espinhonegro', biome: 'floresta', flavor: 'Monólitos cobertos de musgo marcam o limite onde o sol quase não atravessa as copas.' },
        { title: 'Trilha das Raízes Retorcidas', biome: 'floresta', flavor: 'Raízes altas se entrelaçam pelo chão úmido sob o cheiro forte de resina e folhas molhadas.' },
        { title: 'Riacho das Pedras Musgosas', biome: 'floresta', flavor: 'Água fria e turva corta a mata entre pedras escorregadias e troncos caídos.' },
        { title: 'Ruínas do Velho Caçador', biome: 'ruinas', flavor: 'Muros de pedra cobertos de hera guardam antigos símbolos entalhados por patrulheiros esquecidos.' },
        { title: 'Bosque da Névoa Espessa', biome: 'floresta', flavor: 'A bruma envolve os troncos enquanto corvos silenciosos observam dos galhos mais altos.' },
        { title: 'Clareira das Lanternas de Vagalumes', biome: 'floresta', noCombat: true, flavor: 'Vagalumes azulados iluminam um refúgio calmo antes do coração da Árvore-Sombra — sem combates comuns.' }
      ],
      roomPrefixes: ['Trilha', 'Clareira', 'Bosque', 'Ravina', 'Abrigo', 'Vereda'],
      roomSuffixes: ['das Raízes Retorcidas', 'do Orvalho Rubro', 'dos Corvos Calados', 'da Névoa Espessa', 'das Flores Pálidas', 'do Riacho Turvo'],
      atmospheres: [
        'O canto dos pássaros cessa subitamente quando você pisa nas folhas secas.',
        'Lanternas de vagalumes azulados flutuam entre os troncos retorcidos.',
        'O cheiro de resina e terra molhada mascara qualquer rastro recente.',
        'Galhos estalam acima de sua cabeça, mas nada se revela.'
      ]
    },
    {
      chapter: 3,
      id: 'cap3_pantano',
      title: 'Cap. III — O Pântano das Águas Turvas',
      biome: 'pantano',
      isDark: false,
      hook: 'Além da floresta, a água escureceu e doenças começaram a subir pelo rio até a vila. Navegue pelas passarelas e ilhotas do pântano para silenciar a fonte da praga.',
      startRoomTitle: 'Cais das Tábuas Podres',
      startRoomFlavor: 'Passarelas de madeira rangem sobre águas paradas cobertas de limo verde. Bolhas lentas estouram na superfície.',
      bossRoomTitle: 'Ilhota do Barco Afundado',
      bossRoomFlavor: 'O casco partido de uma antiga barcaça repousa no centro do brejo. Entre névoa sulfurosa, a criatura que envenena as águas emerge.',
      bossRelic: { name: 'Talismã do Brejo', type: 'armor', desc: '+1 na CA e proteção contra miasmas.' },
      routeStages: [
        { title: 'Margem da Floresta Úmida', biome: 'floresta', flavor: 'O solo firme dá lugar a raízes encharcadas e juncos altos à medida que o rio escurece.' },
        { title: 'Cais das Tábuas Podres', biome: 'pantano', flavor: 'Passarelas estreitas de madeira rangem sobre águas paradas cobertas de limo verde.' },
        { title: 'Passarelas do Mangue', biome: 'pantano', flavor: 'Salgueiros inclinados mergulham seus galhos no brejo enquanto bolhas lentas sobem à superfície.' },
        { title: 'Aldeia Palafita Abandonada', biome: 'pantano', flavor: 'Cabanas erguidas sobre estacas apodrecidas balançam suavemente sob a névoa esverdeada.' },
        { title: 'Canal da Névoa Verde', biome: 'pantano', flavor: 'O ar pesado tem cheiro de turfa molhada e ervas amargas ao longo do canal estreito.' },
        { title: 'Cemitério de Barcos Encalhados', biome: 'navio', flavor: 'Cascos antigos meio submersos formam pontes improvisadas entre bancos de lama.' },
        { title: 'Ilhota Seca das Fogueiras Frias', biome: 'pantano', noCombat: true, flavor: 'Um banco de terra firme e seco oferece trégua silenciosa antes do desafio do barco afundado.' }
      ],
      roomPrefixes: ['Passarela', 'Ilhota', 'Brejo', 'Canal', 'Mangue', 'Atoleiro'],
      roomSuffixes: ['das Águas Paradas', 'dos Salgueiros', 'da Névoa Verde', 'dos Juncos Altos', 'das Raízes Submersas', 'do Lodo Frio'],
      atmospheres: [
        'Sapos silenciam assim que suas botas tocam as tábuas úmidas.',
        'Uma névoa esverdeada desliza rente à água parada.',
        'Raízes retorcidas emergem do lodo como dedos nodosos.',
        'O ar pesado tem cheiro de turfa molhada e ervas amargas.'
      ]
    },
    {
      chapter: 4,
      id: 'cap4_navio',
      title: 'Cap. IV — Travessia do Navio & Ilha',
      biome: 'navio',
      isDark: false,
      hook: 'Parta pela estrada até a floresta costeira e o cais, embarque no navio (porão, convés, proa e casa das máquinas), alcance a ilha e faça a travessia calma de retorno até o Guardião dos Mares!',
      startRoomTitle: 'Estrada para o Litoral',
      startRoomFlavor: 'Você deixa a vila para trás seguindo a estrada de terra batida rumo à brisa salgada do litoral.',
      bossRoomTitle: 'Convés do Guardião dos Mares',
      bossRoomFlavor: 'Na etapa final da travessia de retorno, as águas se abrem sob relâmpagos e o verdadeiro Guardião dos Mares bloqueia a volta à terra firme!',
      bossRelic: { name: 'Bússola do Almirante', type: 'weapon', desc: '+1 em jogadas de ataque e dano.' },
      routeStages: [
        { title: 'Estrada para o Litoral', biome: 'estrada', flavor: 'A estrada de terra batida desce entre colinas em direção à brisa salgada do mar.' },
        { title: 'Floresta Costeira', biome: 'floresta', flavor: 'Pinheiros inclinados pelo vento marítimo escondem trilhas úmidas antes do porto.' },
        { title: 'Cais do Porto', biome: 'estrada', flavor: 'Trapiches de madeira rangem sobre a maré enquanto marinheiros preparam a embarcação para zarpar.' },
        { title: 'Interior do Navio (Porão & Cabines)', biome: 'navio', flavor: 'Já a bordo, lamparinas a óleo balançam nos corredores estreitos entre tonéis, cabines e madeira salgada.' },
        { title: 'Convés Principal do Navio', biome: 'navio', flavor: 'As velas estufam com força no convés aberto enquanto ondas geladas quebram contra a amurada.' },
        { title: 'Proa do Navio', biome: 'navio', flavor: 'Na ponta extrema do casco, a espuma corta o horizonte em direção a uma ilha envolta em névoa.' },
        { title: 'Sala das Máquinas & Caldeira', biome: 'navio', flavor: 'Engrenagens de bronze, vapor quente e o rugido das fornalhas mantêm o navio firme contra a correnteza.' },
        { title: 'Ilha da Travessia', biome: 'floresta', flavor: 'A âncora cai em uma enseada selvagem de areia escura, ruínas antigas e mata fechada.' },
        { title: 'Retorno ao Navio (Mar Calmo)', biome: 'navio', noCombat: true, flavor: 'De volta ao navio para a viagem de retorno, o mar acalma em um silêncio tenso — sem combates comuns até o desafio do Guardião.' }
      ],
      roomPrefixes: ['Convés', 'Porão', 'Proa', 'Sala das Máquinas', 'Cais', 'Enseada'],
      roomSuffixes: ['das Velas Rasgadas', 'do Leme Firme', 'da Âncora Negra', 'dos Tonéis de Rum', 'da Maré Alta', 'dos Relâmpagos'],
      atmospheres: [
        'Ondas geladas quebram contra a amurada molhando as tábuas do navio.',
        'Cordas e roldanas rangem alto acompanhando o balanço do mar.',
        'Gaivotas silenciosas acompanham a espuma deixada pela popa.',
        'O cheiro forte de maresia e madeira molhada toma conta do ar.'
      ]
    },
    {
      chapter: 5,
      id: 'cap5_deserto',
      title: 'Cap. V — O Deserto de Sal & Oásis',
      biome: 'deserto',
      isDark: false,
      hook: 'Ao desembarcar na costa seca, o selo revela que o culto responsável pela crise se esconde além das dunas brancas do Deserto de Sal. Atravesse o sol escaldante até o templo do oásis.',
      startRoomTitle: 'Pátio dos Relógios de Sol',
      startRoomFlavor: 'Colunas quebradas projetam sombras duplas sobre a areia branca. O ar é seco, imóvel e carregado de presságios.',
      bossRoomTitle: 'Altar da Penumbra Perpétua',
      bossRoomFlavor: 'Um disco de obsidiana flutua sobre o altar no centro do oásis seco, absorvendo a luz do dia. O guardião solar desperta.',
      bossRelic: { name: 'Amuleto do Eclipse', type: 'armor', desc: '+1 na CA por proteção solar e lunar.' },
      routeStages: [
        { title: 'Praia da Costa Seca', biome: 'estrada', flavor: 'A maresia dá lugar ao vento quente e à areia clara assim que você deixa o litoral.' },
        { title: 'Dunas de Sal Branco', biome: 'deserto', flavor: 'Cristais de sal refletem o sol escaldante criando miragens trêmulas no horizonte.' },
        { title: 'Cânion dos Ventos Quentes', biome: 'deserto', flavor: 'Paredões alaranjados canalizam rajadas secas que carregam areia fina pelo caminho.' },
        { title: 'Ruínas dos Relógios de Sol', biome: 'ruinas', flavor: 'Colunas partidas e afrescos dourados narram antigos reis que desafiaram os astros.' },
        { title: 'Caravançarai Soterrado', biome: 'deserto', flavor: 'Arcos de pedra meio cobertos pela areia servem de abrigo a viajantes e saqueadores.' },
        { title: 'Oásis das Palmeiras Brancas', biome: 'deserto', noCombat: true, flavor: 'Um espelho de água fresca cercado de tamareiras traz calma e fôlego antes do altar final.' }
      ],
      roomPrefixes: ['Duna', 'Oásis', 'Colunata', 'Trilha', 'Cânion', 'Ruína'],
      roomSuffixes: ['do Sal Branco', 'da Sombra Dupla', 'dos Escribas', 'do Sol Pálido', 'das Ampulhetas', 'do Vento Quente'],
      atmospheres: [
        'Areia fina escorre em filetes constantes sobre os degraus de pedra.',
        'Miragens trêmulas distorcem o horizonte sob o calor seco.',
        'Afrescos dourados narram reis antigos que desafiaram os astros.',
        'O vento do deserto assobia entre colunas partidas.'
      ]
    },
    {
      chapter: 6,
      id: 'cap6_cemiterio',
      title: 'Cap. VI — O Cemitério das Névoas',
      biome: 'cemiterio',
      isDark: false,
      hook: 'Na borda do deserto, sob lua cheia enevoada, estende-se um cemitério secular onde se esconde a entrada para as catacumbas. Os mortos despertaram ao redor dos mausoléus.',
      startRoomTitle: 'Portão de Ferro Enferrujado',
      startRoomFlavor: 'As grades negras rangem ao vento noturno. Lápides inclinadas e ciprestes sombrios alinham-se ao longo das alamedas de pedra.',
      bossRoomTitle: 'Mausoléu do Guardião Pálido',
      bossRoomFlavor: 'Sob um arco de mármore rachado, o guardião do cemitério ergue sua lanterna azulada diante da escadaria que desce para o subsolo.',
      bossRelic: { name: 'Lanterna das Almas', type: 'armor', desc: '+1 na CA e proteção contra mortos-vivos.' },
      routeStages: [
        { title: 'Borda do Deserto Frio', biome: 'deserto', flavor: 'A areia esfria sob a lua cheia enevoada revelando os muros antigos do cemitério adiante.' },
        { title: 'Portão de Ferro Enferrujado', biome: 'cemiterio', flavor: 'As grades negras rangem ao vento noturno abrindo passagem para as alamedas de pedra.' },
        { title: 'Alameda dos Ciprestes', biome: 'cemiterio', flavor: 'Árvores esguias e lápides inclinadas mergulham o caminho em uma névoa fria e silenciosa.' },
        { title: 'Capela dos Sinos Calados', biome: 'cemiterio', flavor: 'Vitrais partidos deixam o luar iluminar bancos empoeirados e velas meio derretidas.' },
        { title: 'Jazigos das Famílias Antigas', biome: 'cemiterio', flavor: 'Brasões desgastados e estátuas de pedra vigiam os túmulos mais antigos da região.' },
        { title: 'Claustro da Lua Pálida', biome: 'cemiterio', flavor: 'Arcos de mármore ecoam passos distantes entre flores secas e lanternas apagadas.' },
        { title: 'Escadaria das Velas Serenas', biome: 'cemiterio', noCombat: true, flavor: 'Velas acesas em fileira afastam os mortos-vivos comuns antes do mausoléu do Guardião Pálido.' }
      ],
      roomPrefixes: ['Alameda', 'Mausoléu', 'Jazigo', 'Capela', 'Claustro', 'Cova'],
      roomSuffixes: ['das Lápides Caídas', 'dos Ciprestes', 'da Lua Pálida', 'das Flores Secas', 'dos Sinos Calados', 'da Névoa Fria'],
      atmospheres: [
        'A névoa fria envolve seus tornozelos entre lápides cobertas de musgo.',
        'Uma coruja pousa sobre uma estátua de anjo quebrada observando você.',
        'Velas meio derretidas ainda ardem diante de um jazigo antigo.',
        'O som distante de pás ou passos ecoa por trás dos mausoléus.'
      ]
    },
    {
      chapter: 7,
      id: 'cap7_catacumba',
      title: 'Cap. VII — As Catacumbas do Eclipse',
      biome: 'caverna',
      isDark: true,
      hook: 'Sob o templo do deserto abre-se a descida final: cavernas mergulhadas no breu absoluto onde repousa a origem de todas as ameaças desta Era. Traga tochas!',
      startRoomTitle: 'Pórtico das Cinzas',
      startRoomFlavor: 'Degraus gastos descem sob arcos de basalto rumo à escuridão subterrânea. Sem tocha acesa, o breu engole cada passo.',
      bossRoomTitle: 'Trono da Coroa Partida',
      bossRoomFlavor: 'Um salão circular onde velas azuis ardem sem vento. No centro, diante de um sarcófago aberto, o senhor desta Era ergue sua arma.',
      bossRelic: { name: 'Coroa Estilhaçada', type: 'weapon', desc: '+1 em jogadas de ataque e dano.' },
      routeStages: [
        { title: 'Descida do Mausoléu', biome: 'cemiterio', flavor: 'Degraus frios mergulham sob o cemitério deixando o vento da superfície para trás.' },
        { title: 'Pórtico das Cinzas', biome: 'caverna', flavor: 'Arcos de basalto abrem o caminho para o breu absoluto das catacumbas profundas.' },
        { title: 'Galerias dos Sussurros', biome: 'caverna', flavor: 'Gotas lentas ecoam em poças escuras enquanto inscrições antigas acompanham as paredes.' },
        { title: 'Ossário dos Antigos Heróis', biome: 'caverna', flavor: 'Nichos esculpidos na rocha guardam escudos partidos e a memória de gerações passadas.' },
        { title: 'Câmara das Runas Quebradas', biome: 'torre', flavor: 'Selos arcanos rachados pulsam em azul pálido tentando conter a energia do eclipse.' },
        { title: 'Salão das Estátuas Cegas', biome: 'caverna', flavor: 'Colossos de pedra ladeiam o corredor principal que conduz ao coração subterrâneo.' },
        { title: 'Antecâmara da Coroa', biome: 'caverna', noCombat: true, flavor: 'Um salão silencioso de velas azuis concede o último instante de preparo antes do Trono Final.' }
      ],
      roomPrefixes: ['Cripta', 'Galeria', 'Ossário', 'Caverna', 'Corredor', 'Câmara'],
      roomSuffixes: ['dos Sussurros', 'da Vigília', 'das Velas Fúnebres', 'do Juramento', 'das Estátuas Cegas', 'do Eclipse'],
      atmospheres: [
        'Gotas lentas ecoam em poças escuras pelo piso de pedra.',
        'Inscrições em idioma antigo acompanham as paredes rachadas.',
        'Uma brisa gélida faz a chama da sua tocha hesitar.',
        'O eco dos seus passos se perde nas galerias profundas.'
      ]
    }
  ];

  const ONESHOT_THEMES = [
    {
      id: 'catacumbas_rei_cinzento',
      title: 'As Catacumbas do Rei Cinzento',
      isDark: true,
      biome: 'caverna',
      hook: 'Sob uma vila silenciosa, um selo secular rachou. Os mortos não buscam sangue — buscam um herdeiro para uma coroa amaldiçoada.',
      startRoomTitle: 'Pórtico das Cinzas',
      startRoomFlavor: 'Degraus gastos descem sob arcos de basalto. O cheiro de cera velha e terra úmida envolve sua tocha. O caminho de volta à superfície permanece aberto atrás de você.',
      bossRoomTitle: 'Trono da Coroa Partida',
      bossRoomFlavor: 'Um salão circular onde velas azuis ardem sem vento. No centro, diante de um sarcófago aberto, o guardião final ergue sua arma.',
      bossRelic: { name: 'Anel do Rei Cinzento', type: 'armor', desc: '+1 na CA por proteção espectral.' },
      routeStages: [
        { title: 'Pórtico das Cinzas', biome: 'caverna', flavor: 'Degraus gastos descem sob arcos de basalto rumo às criptas silenciosas.' },
        { title: 'Galeria das Velas Fúnebres', biome: 'caverna', flavor: 'Chamas trêmulas iluminam afrescos antigos sobre a dinastia cinzenta.' },
        { title: 'Ossário do Juramento', biome: 'caverna', flavor: 'Armaduras enferrujadas ladeiam o corredor de pedra fria.' },
        { title: 'Capela da Vigília', biome: 'caverna', noCombat: true, flavor: 'Um pequeno altar preservado oferece respiro antes do trono.' }
      ],
      roomPrefixes: ['Cripta', 'Galeria', 'Ossário', 'Capela', 'Corredor', 'Câmara'],
      roomSuffixes: ['dos Sussurros', 'da Vigília', 'das Velas Fúnebres', 'do Juramento', 'das Estátuas Cegas', 'do Pó Dourado'],
      atmospheres: [
        'Gotas lentas ecoam em poças escuras pelo piso de pedra.',
        'Inscrições em idioma antigo acompanham as paredes rachadas.',
        'Uma brisa gélida faz a chama da sua lanterna hesitar.',
        'Armaduras enferrujadas parecem acompanhar seus passos no canto dos olhos.'
      ]
    },
    {
      id: 'floresta_brumas',
      title: 'A Floresta das Brumas Eternas',
      isDark: false,
      biome: 'floresta',
      hook: 'Caravanas somem toda lua nova nas trilhas de Espinhonegro. Dizem que a própria mata muda de lugar para testar quem ousa atravessá-la.',
      startRoomTitle: 'Clareira dos Marcos de Pedra',
      startRoomFlavor: 'Três monólitos cobertos de musgo marcam a entrada da mata fechada. A névoa densa se abre em trilhas estreitas diante de você.',
      bossRoomTitle: 'Coração da Árvore-Sombra',
      bossRoomFlavor: 'Raízes colossais formam uma catedral natural. No centro, seiva negra pulsa sob a guarda do senhor deste território.',
      bossRelic: { name: 'Lâmina de Espinho-Prata', type: 'weapon', desc: '+1 em jogadas de ataque e dano.' },
      routeStages: [
        { title: 'Clareira dos Marcos', biome: 'floresta', flavor: 'Monólitos de musgo indicam a entrada das trilhas mutáveis.' },
        { title: 'Bosque das Flores Pálidas', biome: 'floresta', flavor: 'Névoa baixa envolve troncos antigos e o riacho turvo.' },
        { title: 'Ravina das Raízes', biome: 'floresta', flavor: 'Galhos entrelaçados formam túneis naturais sob a mata fechada.' },
        { title: 'Abrigo dos Vagalumes', biome: 'floresta', noCombat: true, flavor: 'Luz suave de vagalumes acalma a mata antes da Árvore-Sombra.' }
      ],
      roomPrefixes: ['Trilha', 'Clareira', 'Bosque', 'Pântano', 'Ravina', 'Abrigo'],
      roomSuffixes: ['das Raízes Retorcidas', 'do Orvalho Rubro', 'dos Corvos Calados', 'da Névoa Espessa', 'das Flores Pálidas', 'do Riacho Turvo'],
      atmospheres: [
        'O canto dos pássaros cessa subitamente quando você pisa nas folhas secas.',
        'Lanternas de vagalumes azulados flutuam entre os troncos retorcidos.',
        'O cheiro de resina e terra molhada mascara qualquer rastro recente.',
        'Galhos estalam acima de sua cabeça, mas nada se revela.'
      ]
    },
    {
      id: 'torre_invertida',
      title: 'A Torre Invertida de Vaelor',
      isDark: true,
      biome: 'torre',
      hook: 'Um arquimago desapareceu deixando uma torre cravada de ponta-cabeça no penhasco. Cada andar guarda experimentos que escaparam do controle.',
      startRoomTitle: 'Vestíbulo dos Espelhos',
      startRoomFlavor: 'Escadarias espirais descem para o abismo arcano. Runas prateadas pulsam suavemente no piso de mármore.',
      bossRoomTitle: 'Observatório do Eclipse',
      bossRoomFlavor: 'Um astrolábio gigante gira sem engrenagens sob uma cúpula ilusória de estrelas. O guardião da torre bloqueia o núcleo arcano.',
      bossRelic: { name: 'Manto de Vaelor', type: 'armor', desc: '+1 na CA por campo arcano sutil.' },
      routeStages: [
        { title: 'Vestíbulo dos Espelhos', biome: 'torre', flavor: 'Escadarias espirais descem para o abismo arcano sob runas prateadas.' },
        { title: 'Biblioteca dos Relógios Parados', biome: 'torre', flavor: 'Pergaminhos soltos sussurram fórmulas enquanto poeira luminosa sobe ao teto.' },
        { title: 'Laboratório do Éter Denso', biome: 'torre', flavor: 'Frascos quebrados e alambiques vibram com energia instável.' },
        { title: 'Passarela do Espelho Opaco', biome: 'torre', noCombat: true, flavor: 'Um patamar estável permite recuperar o foco antes do Observatório.' }
      ],
      roomPrefixes: ['Laboratório', 'Biblioteca', 'Salão', 'Passarela', 'Oficina', 'Câmara'],
      roomSuffixes: ['dos Relógios Parados', 'das Runas Vivas', 'do Éter Denso', 'dos Frascos Quebrados', 'das Sombras Geométricas', 'do Espelho Opaco'],
      atmospheres: [
        'Poeira luminosa flutua contra a gravidade, subindo lentamente até o teto.',
        'O zumbido distante de energia arcana faz os pelos dos braços arrepiarem.',
        'Pergaminhos soltos sussurram fórmulas incompletas quando o ar passa.',
        'Os reflexos nas superfícies metálicas chegam com um segundo de atraso.'
      ]
    },
    {
      id: 'forte_ecos',
      title: 'O Forte dos Ecos Perdidos',
      isDark: false,
      biome: 'forte',
      hook: 'Uma fortaleza de fronteira foi abandonada em uma única noite. Mercenários e saqueadores que entraram lá dentro nunca mais saíram.',
      startRoomTitle: 'Portão da Ponte Levadiça',
      startRoomFlavor: 'Correntes partidas balançam ao vento sobre o fosso seco. Bandeiras rasgadas anunciam uma guarnição que não existe mais.',
      bossRoomTitle: 'Sala de Guerra do Comandante',
      bossRoomFlavor: 'Um mapa entalhado em carvalho ocupa o centro do salão, cravado de adagas. O último senhor do forte ergue-se para o duelo final.',
      bossRelic: { name: 'Aço do Capitão', type: 'weapon', desc: '+1 em jogadas de ataque e dano.' },
      routeStages: [
        { title: 'Portão da Ponte Levadiça', biome: 'forte', flavor: 'Correntes partidas balançam sobre o fosso seco diante da muralha.' },
        { title: 'Pátio das Bandeiras Rasgadas', biome: 'forte', flavor: 'O vento assobia pelas seteiras sobre marcas recentes de lâminas.' },
        { title: 'Quartel & Arsenal', biome: 'forte', flavor: 'Escudos partidos e brasas frias revelam batalhas recentes.' },
        { title: 'Torreão do Sino Rachado', biome: 'forte', noCombat: true, flavor: 'O topo silencioso do torreão oferece trégua antes da Sala de Guerra.' }
      ],
      roomPrefixes: ['Quartel', 'Pátio', 'Torreão', 'Arsenal', 'Muralha', 'Depósito'],
      roomSuffixes: ['das Bandeiras Rasgadas', 'do Sino Rachado', 'dos Escudos Partidos', 'da Vigília Morta', 'das Seteiras', 'do Ferro Velho'],
      atmospheres: [
        'O vento atravessa as seteiras produzindo um assobio quase humano.',
        'Marcas de lâminas recentes riscam os pilares de pedra.',
        'Brasas frias em um braseiro indicam que alguém passou por aqui há pouco.',
        'Ecos de passos distantes parecem imitar o ritmo da sua caminhada.'
      ]
    },
    {
      id: 'mercado_subterraneo',
      title: 'As Cavernas de Khaz-Mur',
      isDark: true,
      biome: 'caverna',
      hook: 'Nas cavernas profundas sob a capital existe uma feira proibida onde memórias, relíquias e dívidas de sangue são leiloadas no breu.',
      startRoomTitle: 'Túnel das Lanternas Verdes',
      startRoomFlavor: 'Arcos escavados na rocha levam a tendas vazias e becos de pedra polida. O murmúrio das profundezas convida quem tem coragem.',
      bossRoomTitle: 'Cofre do Leiloeiro Sombrio',
      bossRoomFlavor: 'Pilhas de moedas antigas e contratos selados em cera negra cercam o palco central. O mestre do cofre não aceita intrusos.',
      bossRelic: { name: 'Adaga de Khaz-Mur', type: 'weapon', desc: '+1 em jogadas de ataque e dano.' },
      routeStages: [
        { title: 'Túnel das Lanternas Verdes', biome: 'caverna', flavor: 'Cogumelos bioluminescentes pintam a rocha de turquesa pálido.' },
        { title: 'Praça das Balanças de Latão', biome: 'caverna', flavor: 'Tendas vazias e cheiro de especiarias raras marcam a antiga feira.' },
        { title: 'Armazém dos Contrabandistas', biome: 'caverna', flavor: 'Símbolos ladinos riscam os batentes perto de baús trancados.' },
        { title: 'Ponte do Eco Metálico', biome: 'caverna', noCombat: true, flavor: 'Uma ponte silenciosa leva até as portas do Cofre do Leiloeiro.' }
      ],
      roomPrefixes: ['Beco', 'Arcada', 'Caverna', 'Praça', 'Armazém', 'Ponte'],
      roomSuffixes: ['dos Fungos Azuis', 'das Balanças de Latão', 'dos Contrabandistas', 'da Névoa Quente', 'das Chaves Perdidas', 'do Eco Metálico'],
      atmospheres: [
        'Cogumelos bioluminescentes pintam as rochas de turquesa pálido.',
        'Cheiro de especiarias raras mistura-se ao odor de enxofre distante.',
        'Símbolos de guildas ladinas estão riscados perto dos batentes.',
        'Moedas falsas brilham no chão como isca para olhos apressados.'
      ]
    },
    {
      id: 'ruinas_eclipse',
      title: 'As Ruínas do Eclipse',
      isDark: true,
      biome: 'ruinas',
      hook: 'Um templo esquecido no deserto de sal só revela suas portas quando o sol empalidece. Lá dentro repousa um segredo que altera destinos.',
      startRoomTitle: 'Pátio dos Relógios de Sol',
      startRoomFlavor: 'Colunas quebradas projetam sombras duplas sobre a areia branca. O ar é seco, imóvel e carregado de presságios.',
      bossRoomTitle: 'Altar da Penumbra Perpétua',
      bossRoomFlavor: 'Um disco de obsidiana flutua sobre o altar central, absorvendo a luz das tochas. A entidade guardiã desperta.',
      bossRelic: { name: 'Amuleto do Eclipse', type: 'armor', desc: '+1 na CA por proteção solar e lunar.' },
      routeStages: [
        { title: 'Pátio dos Relógios de Sol', biome: 'ruinas', flavor: 'Colunas quebradas projetam sombras duplas sobre o sal branco.' },
        { title: 'Colunata dos Escribas', biome: 'ruinas', flavor: 'Afrescos dourados narram reis que desafiaram o eclipse.' },
        { title: 'Câmara das Ampulhetas', biome: 'ruinas', flavor: 'Areia fina escorre em filetes constantes pelas fendas do teto.' },
        { title: 'Santuário do Silêncio', biome: 'ruinas', noCombat: true, flavor: 'Um recinto sombreado concede calma antes do Altar da Penumbra.' }
      ],
      roomPrefixes: ['Santuário', 'Colunata', 'Câmara', 'Pátio', 'Passagem', 'Cripta'],
      roomSuffixes: ['do Sal Branco', 'da Sombra Dupla', 'dos Escribas', 'do Sol Pálido', 'das Ampulhetas', 'do Silêncio'],
      atmospheres: [
        'Areia fina escorre em filetes constantes pelas fendas do teto.',
        'Afrescos dourados narram reis que desafiaram os astros.',
        'O calor seco parece drenar o fôlego a cada passo apressado.',
        'Um brilho prateado contorna brevemente o fio da sua arma.'
      ]
    }
  ];

  // Eventos Narrativos de Cartas (conectam escolhas via storyFlags!)
  const STORY_EVENTS = [
    {
      id: 'destrocos_equipamento',
      title: 'Destroços de um Velho Acampamento',
      tag: 'Sobrevivência & Coleta',
      text: 'Entre tábuas podres e lonas rasgadas, você encontra os restos de um posto avançado abandonado. Para quem começou de mãos vazias, qualquer pedaço de ferro ou couro pode fazer diferença entre viver e cair.',
      choices: [
        {
          id: 'vasculhar_armas',
          title: 'Vasculhar os destroços por equipamento',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 9,
          desc: 'Procura uma arma utilizável ou proteção de couro entre os escombros.',
          onSuccess: {
            text: 'Você remove uma tábua pesada e encontra equipamento em bom estado, 1 Tocha e algumas moedas esquecidas!',
            grantLoot: true,
            torches: 1,
            gold: 15,
            xp: 120
          },
          onFail: {
            text: 'A maior parte está enferrujada demais, mas você ainda consegue aproveitar algo útil e 1 Tocha seca.',
            grantLoot: true,
            torches: 1,
            xp: 75
          }
        },
        {
          id: 'procurar_suprimentos',
          title: 'Buscar ervas e frascos medicinais',
          type: 'skill',
          skill: 'sobrevivencia',
          dcOffset: 9,
          desc: 'Inspeciona alforjes rasgados atrás de curativos e poções.',
          onSuccess: {
            text: 'Em um estojo de madeira fechado, você recupera uma Poção de Cura e 2 Rações de Viagem intactas!',
            potions: 1,
            rations: 2,
            xp: 115
          },
          onFail: {
            text: 'Os frascos secaram, mas você encontra 1 Ração embalada e algumas moedas perdidas no forro da bolsa.',
            rations: 1,
            gold: 12,
            xp: 70
          }
        }
      ]
    },
    {
      id: 'prisioneiro_correntes',
      title: 'O Prisioneiro da Cela Quebrada',
      tag: 'Encontro Narrativo',
      text: 'Um batedor ferido está acorrentado a um pilar de ferro. Ao vê-lo, ergue as mãos: "Não sou inimigo! Se me libertar, conto a fraqueza do guardião deste lugar — ou pode pegar minha bolsa e seguir sozinho."',
      choices: [
        {
          id: 'libertar',
          title: 'Quebrar as correntes',
          type: 'skill',
          skill: 'ladinagem',
          dcOffset: 11,
          desc: 'Tenta abrir a fechadura (ou forçar o elo) para libertar o prisioneiro.',
          onSuccess: {
            text: 'A trava cede com um estalo seco. Grato, o batedor revela um ponto fraco do guardião final e lhe entrega uma poção de cura antes de fugir pelo caminho que você abriu.',
            xp: 180,
            potions: 1,
            flag: 'known_weakness',
            deed: 'Libertou um cativo nas profundezas'
          },
          onFail: {
            text: 'A fechadura trava e o barulho atrai um dardo de uma armadilha próxima na parede! Ainda assim, o prisioneiro consegue soltar um grilhão e lhe passa uma dica valiosa antes de fugir.',
            hpDelta: -4,
            xp: 90,
            flag: 'known_weakness'
          }
        },
        {
          id: 'interrogar',
          title: 'Negociar informação primeiro',
          type: 'skill',
          skill: 'diplomacia',
          dcOffset: 11,
          desc: 'Usa lábia e firmeza para extrair o máximo de informações sem se arriscar.',
          onSuccess: {
            text: 'Com palavras precisas, você conquista a confiança dele. Ele revela a fraqueza do guardião e lhe entrega moedas escondidas em sua bota.',
            xp: 160,
            gold: 35,
            flag: 'known_weakness'
          },
          onFail: {
            text: 'Ele desconfia das suas intenções e se cala em teimosia. Você segue adiante sem ajuda, mas ao menos sem ferimentos.',
            xp: 60
          }
        },
        {
          id: 'ignorar',
          title: 'Seguir em silêncio',
          type: 'safe',
          desc: 'Não se envolve. Preserva recursos e tempo.',
          onSuccess: {
            text: 'Você observa à distância e continua sua marcha. O olhar do prisioneiro acompanha sua sombra até desaparecer.',
            xp: 40,
            flag: 'cold_heart'
          }
        }
      ]
    },
    {
      id: 'altar_pacto',
      title: 'O Pedestal do Pacto Escarlate',
      tag: 'Escolha Moral',
      text: 'Sobre um pedestal de pedra negra repousa uma taça de prata preenchida com líquido luminoso. Uma inscrição promete poder imediato a quem oferecer um pouco do próprio sangue.',
      choices: [
        {
          id: 'aceitar_pacto',
          title: 'Selar o pacto de sangue',
          type: 'risk',
          desc: 'Sacrifica vitalidade agora para ganhar +1 permanente em ataque nesta aventura.',
          onSuccess: {
            text: 'Uma chama fria percorre seu braço. Sua ferida arde (-5 PV), mas seus reflexos e golpes ficam sobrenaturalmente afiados!',
            hpDelta: -5,
            weaponBonus: 1,
            xp: 150,
            flag: 'blood_pact',
            deed: 'Selou o Pacto Escarlate'
          }
        },
        {
          id: 'estudar_runas',
          title: 'Decifrar as runas do altar',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 12,
          desc: 'Analisa a magia do pedestal para extrair energia sem pagar o preço.',
          onSuccess: {
            text: 'Você identifica o nó arcano e neutraliza a maldição! A energia purificada restaura suas forças e concede conhecimento valioso.',
            hpDelta: 6,
            xp: 200,
            flag: 'blessed'
          },
          onFail: {
            text: 'A runa reage com um estalo elétrico que queima suas luvas (-4 PV), drenando a taça em fumaça.',
            hpDelta: -4,
            xp: 70
          }
        },
        {
          id: 'destruir_taca',
          title: 'Derrubar o altar',
          type: 'skill',
          skill: 'atletismo',
          dcOffset: 11,
          desc: 'Usa força bruta para encerrar a influência profana.',
          onSuccess: {
            text: 'A taça se estilhaça no chão de pedra. Um suspiro de alívio ecoa pela sala e você encontra moedas antigas sob o pedestal tombado.',
            gold: 40,
            xp: 160,
            flag: 'blessed'
          },
          onFail: {
            text: 'O pedestal é pesado demais e sua tentativa apenas raspa a pedra, deixando um eco ameaçador.',
            xp: 50
          }
        }
      ]
    },
    {
      id: 'diario_explorador',
      title: 'Os Restos de uma Expedição',
      tag: 'Investigação',
      text: 'Mochilas rasgadas e um diário manchado repousam junto à parede. As últimas páginas descrevem um atalho secreto e uma caixa trancada escondida atrás de um bloco solto.',
      choices: [
        {
          id: 'procurar_bloco',
          title: 'Examinar as paredes com atenção',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 11,
          desc: 'Busca o bloco solto descrito no diário.',
          onSuccess: {
            text: 'Seus olhos captam a fenda quase invisível! Atrás da pedra há uma poção intacta, ouro e anotações táticas sobre os perigos adiante.',
            potions: 1,
            gold: 30,
            xp: 170,
            flag: 'secret_key'
          },
          onFail: {
            text: 'Você passa minutos tateando as pedras sem achar o mecanismo, mas ao menos recupera algumas moedas das mochilas.',
            gold: 12,
            xp: 65
          }
        },
        {
          id: 'ler_mapa',
          title: 'Estudar as rotas do diário',
          type: 'skill',
          skill: 'sobrevivencia',
          dcOffset: 10,
          desc: 'Mapeia os rastros e prepara-se para o terreno adiante.',
          onSuccess: {
            text: 'As notas indicam onde o ar circula melhor e onde os monstros costumam fazer tocaia. Você ganha confiança e recupera o fôlego.',
            hpDelta: 5,
            xp: 150,
            flag: 'scouted_ahead'
          },
          onFail: {
            text: 'A tinta está borrada demais pela umidade. Ainda assim, você entende que o perigo maior está no ponto mais profundo do mapa.',
            xp: 60
          }
        }
      ]
    },
    {
      id: 'espirito_enigma',
      title: 'A Esfinge de Fumaça',
      tag: 'Enigma Arcano',
      text: 'Uma silhueta translúcida bloqueia o arco seguinte e fala com voz dupla: "Responda com sabedoria ou astúcia: o que cresce quanto mais você tira dela, mas nunca pode ser segurada?"',
      choices: [
        {
          id: 'responder_cova',
          title: '"Uma cova — ou um abismo."',
          type: 'safe',
          desc: 'Confia na lógica pura para responder ao enigma.',
          onSuccess: {
            text: 'A fumaça inclina a cabeça em aprovação e se dissolve em centelhas prateadas. Sua armadura brilha brevemente (+1 CA nesta aventura) e sua mente se clareia.',
            armorBonus: 1,
            xp: 200,
            flag: 'blessed',
            deed: 'Decifrou o enigma da Esfinge de Fumaça'
          }
        },
        {
          id: 'blefar_espirito',
          title: 'Distrair a aparição com lábia',
          type: 'skill',
          skill: 'diplomacia',
          dcOffset: 12,
          desc: 'Tenta confundir o espírito com um paradoxo retórico.',
          onSuccess: {
            text: 'O espírito pondera seu paradoxo por longos segundos e abre passagem rindo baixinho, deixando cair uma bolsa antiga.',
            gold: 45,
            xp: 170
          },
          onFail: {
            text: 'A aparição percebe o truque e o atravessa com um frio cortante (-5 PV) antes de desaparecer.',
            hpDelta: -5,
            xp: 70
          }
        },
        {
          id: 'resistir_vontade',
          title: 'Forçar passagem ignorando a ilusão',
          type: 'save',
          save: 'will',
          dcOffset: 11,
          desc: 'Teste de Vontade para atravessar a magia sem hesitar.',
          onSuccess: {
            text: 'Sua determinação rasga a ilusão como papel! Você avança ileso e fortalecido.',
            xp: 160
          },
          onFail: {
            text: 'Um choque psíquico faz sua visão turvar por um instante (-4 PV), mas a passagem se abre.',
            hpDelta: -4,
            xp: 80
          }
        }
      ]
    },
    {
      id: 'bando_acampado',
      title: 'Fogueira Recente no Corredor',
      tag: 'Tática',
      text: 'Você avista chamas baixas adiante: dois vigias inimigos cochilam perto de caixotes de suprimentos. Ainda não notaram sua presença.',
      choices: [
        {
          id: 'furtivo_roubar',
          title: 'Passar furtivamente e saquear',
          type: 'skill',
          skill: 'furtividade',
          dcOffset: 11,
          desc: 'Teste de Furtividade para pegar suprimentos sem acordar ninguém.',
          onSuccess: {
            text: 'Silencioso como uma sombra, você recolhe uma poção e moedas de prata sem mover uma única brasa.',
            potions: 1,
            gold: 28,
            xp: 190
          },
          onFail: {
            text: 'Uma bota chuta uma pedra solta! Você recua às pressas sob uma saraivada de flechas mal miradas (-5 PV), mas consegue escapar.',
            hpDelta: -5,
            xp: 80
          }
        },
        {
          id: 'emboscada_rapida',
          title: 'Atacar de surpresa',
          type: 'combat_trigger',
          desc: 'Inicia combate direto com vantagem inicial, garantindo mais XP e saque.',
          onSuccess: {
            text: 'Você avança de arma em punho!'
          }
        },
        {
          id: 'contornar',
          title: 'Contornar pela sombra',
          type: 'safe',
          desc: 'Evita o confronto e preserva sua vida.',
          onSuccess: {
            text: 'Você aproveita as colunas laterais e atravessa a sala sem ser notado.',
            xp: 55
          }
        }
      ]
    },
    {
      id: 'biblioteca_esquecida',
      title: 'Biblioteca Esquecida',
      tag: 'Investigação Arcana',
      text: 'Estantes tortas tombam sobre mesas cobertas de cera petrificada. Pergaminhos ressecados murmuram quando a corrente de ar atravessa o salão silencioso.',
      choices: [
        {
          id: 'decifrar_tomo',
          title: 'Decifrar o tomo encadernado em ferro',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 12,
          desc: 'Tenta extrair segredos antigos das anotações arcanas.',
          onSuccess: {
            text: 'Entre diagramas rasurados, você encontra a brecha ritual que enfraquece o guardião deste lugar!',
            xp: 190,
            flag: 'known_weakness',
            deed: 'Decifrou o tomo da Biblioteca Esquecida'
          },
          onFail: {
            text: 'Um glifo protetor se desfaz em cinzas ardentes contra seus dedos (-4 PV).',
            hpDelta: -4,
            xp: 70
          }
        },
        {
          id: 'buscar_mapa_seco',
          title: 'Procurar mapas e rotas intactas',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 10,
          desc: 'Examina os rolos menos atingidos pela umidade.',
          onSuccess: {
            text: 'Você encontra um croqui preciso dos corredores adiante e uma tocha ainda seca em um tubo de lata.',
            torches: 1,
            xp: 140,
            flag: 'scouted_ahead'
          },
          onFail: {
            text: 'O mofo apagou quase toda a tinta, restando apenas fragmentos sem direção clara.',
            xp: 55
          }
        },
        {
          id: 'recolher_pergaminhos',
          title: 'Recolher fechos e moedas de bronze',
          type: 'safe',
          desc: 'Coleta o que pode ser trocado sem perturbar os tomos.',
          onSuccess: {
            text: 'Você guarda selos metálicos e algumas moedas esquecidas junto às lombadas caídas.',
            gold: 18,
            xp: 60
          }
        }
      ]
    },
    {
      id: 'ponte_correntes',
      title: 'Ponte de Correntes',
      tag: 'Travessia',
      text: 'Uma ponte estreita de tábuas podres balança sobre uma fenda escura, presa apenas por correntes enferrujadas. O vento traz o som distante de água profunda lá embaixo.',
      choices: [
        {
          id: 'atravessar_equilibrio',
          title: 'Atravessar com rapidez e equilíbrio',
          type: 'save',
          save: 'ref',
          dcOffset: 11,
          desc: 'Teste de Reflexos para vencer o balanço antes que as tábuas cedam.',
          onSuccess: {
            text: 'Você corre sobre os apoios firmes e alcança a outra margem enquanto uma prancha despenca no vazio.',
            xp: 160
          },
          onFail: {
            text: 'Uma tábua se parte sob sua bota; você se segura na corrente, mas fere o braço no ferro áspero (-5 PV).',
            hpDelta: -5,
            xp: 75
          }
        },
        {
          id: 'testar_elos',
          title: 'Firmar a corda nos elos mais sólidos',
          type: 'skill',
          skill: 'atletismo',
          dcOffset: 11,
          desc: 'Usa força e técnica para cruzar com segurança pelas correntes laterais.',
          onSuccess: {
            text: 'Você tensiona a passagem e avança sem sustos, observando bem o caminho que se abre adiante.',
            xp: 150,
            flag: 'scouted_ahead'
          },
          onFail: {
            text: 'A ferrugem escorrega na palma das mãos e o tranco desloca seu ombro (-4 PV).',
            hpDelta: -4,
            xp: 70
          }
        },
        {
          id: 'inspecionar_ancoragem',
          title: 'Inspecionar os ganchos na borda',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 10,
          desc: 'Procura um ponto de apoio oculto ou pertences presos na pedra.',
          onSuccess: {
            text: 'Você nota um desvio seguro pela cornija e recupera uma bolsa de couro presa em um pino de ferro.',
            gold: 22,
            xp: 130
          },
          onFail: {
            text: 'A poeira da fenda impede ver detalhes, obrigando você a seguir pela travessia comum.',
            xp: 60
          }
        }
      ]
    },
    {
      id: 'estatua_rei',
      title: 'Estátua do Rei Sem Nome',
      tag: 'Relíquia Antiga',
      text: 'No centro da câmara ergue-se uma estátua colossal de pedra cinzenta com o rosto raspado pelo tempo. Suas mãos descansam sobre uma coroa quebrada coberta de poeira dourada.',
      choices: [
        {
          id: 'honrar_estatua',
          title: 'Inclinar a cabeça e respeitar o silêncio',
          type: 'safe',
          desc: 'Demonstra respeito diante da memória esquecida.',
          onSuccess: {
            text: 'Uma brisa morna percorre o salão como um aceno distante. Seu espírito se acalma e parte do cansaço se dissipa.',
            hpDelta: 4,
            xp: 100,
            flag: 'blessed'
          }
        },
        {
          id: 'ler_inscricao_rei',
          title: 'Estudar os selos gastos no manto de pedra',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 11,
          desc: 'Tenta despertar a antiga proteção gravada na estátua.',
          onSuccess: {
            text: 'A runa sob a poeira reage ao seu toque e envolve sua armadura em uma película pálida (+1 CA nesta aventura)!',
            armorBonus: 1,
            xp: 190,
            deed: 'Despertou a proteção do Rei Sem Nome'
          },
          onFail: {
            text: 'A pedra permanece fria e um estalo seco de energia entorpece seus pulsos (-4 PV).',
            hpDelta: -4,
            xp: 70
          }
        },
        {
          id: 'revistar_pedestal',
          title: 'Procurar um compartimento no pedestal',
          type: 'skill',
          skill: 'ladinagem',
          dcOffset: 11,
          desc: 'Verifica se há fendas ou travas escondidas na base da escultura.',
          onSuccess: {
            text: 'Um nicho discreto desliza para fora, revelando oferendas antigas e uma poção ainda selada.',
            gold: 38,
            potions: 1,
            xp: 160
          },
          onFail: {
            text: 'Uma agulha oculta no encaixe espeta sua mão antes que consiga soltar a pedra (-5 PV).',
            hpDelta: -5,
            xp: 65
          }
        }
      ]
    },
    {
      id: 'bau_trancado',
      title: 'Baú Trancado de Latão',
      tag: 'Tesouro',
      text: 'Encostado à parede úmida, um baú reforçado com chapas de latão exibe uma fechadura complexa. Riscos recentes ao redor indicam que outros já tentaram abri-lo.',
      choices: [
        {
          id: 'abrir_fechadura_bau',
          title: 'Trabalhar a fechadura com precisão',
          type: 'skill',
          skill: 'ladinagem',
          dcOffset: 11,
          desc: 'Usa destreza manual para destravar o baú sem acionar segredos.',
          onSuccess: {
            text: 'Os pinos cedem em silêncio! Dentro há equipamento útil e moedas antigas bem preservadas.',
            grantLoot: true,
            gold: 35,
            xp: 180
          },
          onFail: {
            text: 'A gazua escapa e uma pequena carga de farpas de latão salta da trava (-4 PV).',
            hpDelta: -4,
            xp: 70
          }
        },
        {
          id: 'forcar_tampa_bau',
          title: 'Forçar a tampa com o ombro e alavanca',
          type: 'skill',
          skill: 'atletismo',
          dcOffset: 12,
          desc: 'Apostando na força bruta para romper as dobradiças oxidadas.',
          onSuccess: {
            text: 'O fecho estala e a tampa se abre de vez, revelando suprimentos de valor e ouro.',
            grantLoot: true,
            gold: 25,
            xp: 150
          },
          onFail: {
            text: 'O baú resiste ao impacto e a madeira lascada machuca sua mão (-5 PV).',
            hpDelta: -5,
            xp: 65
          }
        },
        {
          id: 'examinar_selo_bau',
          title: 'Examinar primeiro por sinais de armadilha',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 10,
          desc: 'Procura fios finos ou compartimentos falsos ao redor da caixa.',
          onSuccess: {
            text: 'Você desvia de uma trava envenenada e encontra um fundo falso cheio de moedas e uma poção!',
            gold: 30,
            potions: 1,
            xp: 160
          },
          onFail: {
            text: 'A penumbra esconde os detalhes do mecanismo; melhor não arriscar demais.',
            xp: 55
          }
        }
      ]
    },
    {
      id: 'echo_batalha',
      title: 'Campo de Batalha Antigo',
      tag: 'Sobrevivência & Coleta',
      text: 'Escudos rachados e lanças partidas espalham-se pelo chão frio. O tempo consumiu quase tudo, mas o silêncio pesado sugere que a luta ali foi desesperada.',
      choices: [
        {
          id: 'saquear_arsenal',
          title: 'Vasculhar armas e elmos caídos',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 10,
          desc: 'Procura peças aproveitáveis entre os destroços antigos.',
          onSuccess: {
            text: 'Sob um escudo partido você encontra bom equipamento e algumas moedas oxidadas.',
            grantLoot: true,
            gold: 20,
            xp: 140
          },
          onFail: {
            text: 'Ao revirar um elmo rachado, uma ferrugem úmida corta sua mão e desperta uma febre ruim (-4 PV).',
            hpDelta: -4,
            diseaseId: 'febre_catacumbas',
            xp: 70
          }
        },
        {
          id: 'prestar_respeito',
          title: 'Alinhar as armas em memória dos caídos',
          type: 'safe',
          desc: 'Gasta alguns instantes em respeito silencioso.',
          onSuccess: {
            text: 'O ar parece mais leve ao redor. Você retoma fôlego com a mente serena e o passo firme.',
            energyDelta: 15,
            xp: 110,
            flag: 'blessed'
          }
        },
        {
          id: 'seguir_rastros_batalha',
          title: 'Ler a direção da retirada no chão',
          type: 'skill',
          skill: 'sobrevivencia',
          dcOffset: 11,
          desc: 'Estuda marcas antigas para entender o que espreita adiante.',
          onSuccess: {
            text: 'As marcas revelam rotas mais seguras, além de uma tocha e uma ração intactas em uma mochila seca.',
            rations: 1,
            torches: 1,
            xp: 150,
            flag: 'scouted_ahead'
          },
          onFail: {
            text: 'Poeira e escombros apagaram quase todos os vestígios claros.',
            xp: 60
          }
        }
      ]
    },
    {
      id: 'alavancas_gemeas',
      title: 'As Alavancas Gêmeas',
      tag: 'Mecanismo',
      text: 'Duas alavancas ladeiam um arco selado: uma de ferro negro manchado de fuligem, outra de prata fosca gravada com linhas finas. Um zumbido grave vibra sob as lajes.',
      choices: [
        {
          id: 'puxar_alavanca_ferro',
          title: 'Puxar a alavanca de ferro negro',
          type: 'save',
          save: 'fort',
          dcOffset: 11,
          desc: 'Teste de Fortitude para suportar o gás que pode escapar do selo.',
          onSuccess: {
            text: 'O mecanismo range, libera um sopro de poeira inofensiva e abre um nicho cheio de moedas!',
            gold: 30,
            xp: 160
          },
          onFail: {
            text: 'Uma lufada gélida e doentia atinge seu rosto antes que a trava ceda (-5 PV).',
            hpDelta: -5,
            diseaseId: 'tremor_palido',
            xp: 75
          }
        },
        {
          id: 'puxar_alavanca_prata',
          title: 'Sintonizar a alavanca de prata',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 11,
          desc: 'Tenta acionar o fluxo mágico correto sem sobrecarregar o arco.',
          onSuccess: {
            text: 'As linhas prateadas brilham em harmonia e revelam uma passagem oculta com uma poção rara!',
            potions: 1,
            xp: 180,
            flag: 'secret_key'
          },
          onFail: {
            text: 'Uma centelha fria salta da alavanca e queima seus dedos (-4 PV).',
            hpDelta: -4,
            xp: 70
          }
        },
        {
          id: 'analisar_contrapesos',
          title: 'Estudar os contrapesos na parede',
          type: 'skill',
          skill: 'ladinagem',
          dcOffset: 10,
          desc: 'Verifica qual alavanca destrava o mecanismo com segurança.',
          onSuccess: {
            text: 'Você trava as duas na posição exata, recolhendo moedas do cofre lateral e descobrindo a rota mais segura.',
            gold: 35,
            xp: 170,
            flag: 'scouted_ahead'
          },
          onFail: {
            text: 'O mecanismo é antigo demais para ler sem ferramentas adequadas, mas você evita acioná-lo por engano.',
            xp: 60
          }
        }
      ]
    },
    {
      id: 'fantasma_escriba',
      title: 'O Fantasma do Escriba',
      tag: 'Encontro Espectral',
      text: 'Uma figura translúcida curvada sobre uma escrivaninha inexistente move uma pena invisível no ar. Ao notar sua presença, sussurra: "Quem ainda se importa com o que foi escrito?"',
      choices: [
        {
          id: 'ouvir_lamento_escriba',
          title: 'Ouvir sua história com respeito',
          type: 'skill',
          skill: 'diplomacia',
          dcOffset: 11,
          desc: 'Acalma o espírito para que compartilhe o que sabe.',
          onSuccess: {
            text: 'Comovido, o escriba lê uma última página no vazio e revela a fraqueza do guardião antes de descansar em paz.',
            xp: 180,
            flag: 'known_weakness',
            deed: 'Deu descanso ao Fantasma do Escriba'
          },
          onFail: {
            text: 'O espírito balança a cabeça, preso às próprias memórias, e desaparece lentamente.',
            xp: 65
          }
        },
        {
          id: 'firmar_mente_escriba',
          title: 'Sustentar o olhar contra o sussurro frio',
          type: 'save',
          save: 'will',
          dcOffset: 11,
          desc: 'Teste de Vontade para manter a clareza sob o eco espectral.',
          onSuccess: {
            text: 'Sua mente firme dissipa o lamento. Sob a escrivaninha surgem moedas de prata esquecidas.',
            gold: 30,
            xp: 160
          },
          onFail: {
            text: 'A voz ecoa fundo em seus pensamentos, deixando um frio doloroso (-4 PV).',
            hpDelta: -4,
            xp: 75
          }
        },
        {
          id: 'copiar_notas_escriba',
          title: 'Interpretar os traços luminosos no ar',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 10,
          desc: 'Tenta compreender as fórmulas que a pena traça no vazio.',
          onSuccess: {
            text: 'Os símbolos se fixam em sua memória como uma bênção silenciosa de clareza.',
            xp: 170,
            flag: 'blessed'
          },
          onFail: {
            text: 'As letras se dissolvem rápido demais antes que você entenda o sentido.',
            xp: 60
          }
        }
      ]
    },
    {
      id: 'ninho_ovos',
      title: 'Ninho de Criaturas Adormecidas',
      tag: 'Perigo Silencioso',
      text: 'No canto escuro da sala há um emaranhado de teias grossas e cascas úmidas que pulsam devagar. Um leve calor emana do ninho, e qualquer ruído pode acordar o que dorme lá dentro.',
      choices: [
        {
          id: 'passar_sem_ruido',
          title: 'Deslizar em silêncio e pegar o que brilha',
          type: 'skill',
          skill: 'furtividade',
          dcOffset: 11,
          desc: 'Passa devagar sem perturbar as cascas úmidas.',
          onSuccess: {
            text: 'Sem um único som, você recolhe uma poção e moedas presas nas teias e segue adiante.',
            potions: 1,
            gold: 24,
            xp: 175
          },
          onFail: {
            text: 'Você raspa a bota em uma casca seca! Uma cria salta e morde seu tornozelo antes que você recue (-5 PV).',
            hpDelta: -5,
            xp: 75
          }
        },
        {
          id: 'destruir_ninho',
          title: 'Atacar o ninho antes que acordem',
          type: 'combat_trigger',
          desc: 'Inicia combate imediato para eliminar a ameaça e coletar o saque.',
          onSuccess: {
            text: 'As cascas estalam ao primeiro golpe — a ninhada desperta furiosa!'
          }
        },
        {
          id: 'usar_fumaca_ninho',
          title: 'Espantar as criaturas com fumaça',
          type: 'skill',
          skill: 'sobrevivencia',
          dcOffset: 10,
          desc: 'Usa calor e fumaça controlada para abrir caminho sem luta.',
          onSuccess: {
            text: 'A fumaça força a ninhada a se retrair. Você aproveita o caminho livre e recupera suprimentos secos.',
            rations: 1,
            torches: 1,
            xp: 150
          },
          onFail: {
            text: 'O ar volta na sua direção e arde nos olhos antes que você consiga recuar (-3 PV).',
            hpDelta: -3,
            xp: 65
          }
        }
      ]
    }
  ];

  // Armadilhas 3.5 (Reflexos / Fortitude / Ladinagem)
  const TRAPS = [
    {
      id: 'laminas_pendulo',
      title: 'Corredor das Lâminas Ocultas',
      text: 'Um clique metálico ecoa sob sua bota! Fendas estreitas nas paredes revelam lâminas tensionadas prontas para cruzar o corredor.',
      choices: [
        {
          id: 'esquivar',
          title: 'Saltar para fora da trajetória',
          type: 'save',
          save: 'ref',
          dcOffset: 11,
          desc: 'Teste de Reflexos para evitar as lâminas.',
          onSuccess: { text: 'Você rola sob o aço zunindo e sai sem um arranhão!', xp: 140 },
          onFail: { text: 'Uma lâmina rasga seu ombro antes que você alcance a cobertura (-6 PV).', hpDelta: -6, xp: 70 }
        },
        {
          id: 'desarmar',
          title: 'Travar o mecanismo na parede',
          type: 'skill',
          skill: 'ladinagem',
          dcOffset: 11,
          desc: 'Usa precisão para desativar a armadilha e recuperar peças valiosas.',
          onSuccess: { text: 'Você encaixa uma cunha na engrenagem e desmonta o gatilho com maestria, recuperando metal de alta qualidade.', gold: 25, xp: 180 },
          onFail: { text: 'A mola escapa rápido demais e corta seu antebraço (-5 PV).', hpDelta: -5, xp: 70 }
        }
      ]
    },
    {
      id: 'nevoa_esporos',
      title: 'Câmara dos Esporos Venenosos',
      text: 'Ao abrir a passagem, uma nuvem amarelada de esporos alquímicos explode de vasos rachados no chão.',
      choices: [
        {
          id: 'resistir_fort',
          title: 'Prender o fôlego e avançar',
          type: 'save',
          save: 'fort',
          dcOffset: 11,
          desc: 'Teste de Fortitude contra o veneno.',
          onSuccess: { text: 'Seus pulmões resistem à toxina enquanto você atravessa a nuvem com firmeza.', xp: 140 },
          onFail: { text: 'A tosse ardente drena seu vigor e os esporos entram em seus pulmões (-6 PV).', hpDelta: -6, diseaseId: 'praga_esporos', xp: 70 }
        },
        {
          id: 'identificar_cura',
          title: 'Improvisar filtro e coletar antídoto',
          type: 'skill',
          skill: 'cura',
          dcOffset: 11,
          desc: 'Usa conhecimento de Cura/Alquimia para neutralizar os esporos.',
          onSuccess: { text: 'Você umedece um pano com água do cantil e ainda aproveita um frasco intacto entre os destroços!', potions: 1, xp: 180 },
          onFail: { text: 'Os esporos ardem nos olhos e garganta antes que consiga selar o pano (-4 PV).', hpDelta: -4, xp: 75 }
        }
      ]
    },
    {
      id: 'fossa_estacas',
      title: 'Fossa de Estacas Oculta',
      text: 'O piso falso cede com um estalo oco sob seus pés! Abaixo, estacas escurecidas aguardam quem perder o equilíbrio.',
      choices: [
        {
          id: 'saltar_fossa',
          title: 'Saltar para a borda firme',
          type: 'save',
          save: 'ref',
          dcOffset: 11,
          desc: 'Teste de Reflexos para escapar da queda.',
          onSuccess: { text: 'Você se projeta para frente e agarra a pedra firme bem a tempo!', xp: 145 },
          onFail: { text: 'Uma das estacas raspa sua perna antes que você consiga subir de volta (-6 PV).', hpDelta: -6, xp: 70 }
        },
        {
          id: 'desarmar_alcapao',
          title: 'Travar o alçapão com cunhas',
          type: 'skill',
          skill: 'ladinagem',
          dcOffset: 11,
          desc: 'Desativa a dobradiça da tampa para passar com segurança.',
          onSuccess: { text: 'Você calça o mecanismo e descobre uma bolsa caída na beira da fossa.', gold: 22, xp: 175 },
          onFail: { text: 'A borda escorrega durante o ajuste e machuca seu joelho (-4 PV).', hpDelta: -4, xp: 70 }
        }
      ]
    },
    {
      id: 'runa_explosiva',
      title: 'Runa Explosiva no Piso',
      text: 'Linhas vermelhas despertam sob a poeira entre seus pés. Um zumbido agudo anuncia que a runa está prestes a detonar!',
      choices: [
        {
          id: 'desfazer_runa',
          title: 'Romper o círculo arcano',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 12,
          desc: 'Interrompe o fluxo mágico antes da explosão.',
          onSuccess: { text: 'Com um risco preciso na pedra, você desfaz o selo e dissipa a energia com maestria!', xp: 190 },
          onFail: { text: 'O glifo explode em brasas frias antes do último traço (-6 PV).', hpDelta: -6, xp: 75 }
        },
        {
          id: 'mergulhar_cobertura',
          title: 'Mergulhar para trás da coluna',
          type: 'save',
          save: 'ref',
          dcOffset: 11,
          desc: 'Teste de Reflexos para escapar do impacto.',
          onSuccess: { text: 'O estrondo sacode a poeira, mas a coluna absorve toda a rajada!', xp: 145 },
          onFail: { text: 'O deslocamento de ar atinge suas costas e lança você contra a parede (-5 PV).', hpDelta: -5, xp: 70 }
        }
      ]
    },
    {
      id: 'teto_desabando',
      title: 'Teto em Desabamento',
      text: 'A rocha acima estala com violência! Pequenas pedras caem em chuva rápida antes que um bloco inteiro ameaçe fechar o corredor.',
      choices: [
        {
          id: 'segurar_viga',
          title: 'Apoiar o escudo e suportar o impacto',
          type: 'save',
          save: 'fort',
          dcOffset: 11,
          desc: 'Teste de Fortitude para resistir ao peso e à poeira sufocante.',
          onSuccess: { text: 'Você firma os pés e suporta a chuva de pedras sem ceder um passo!', xp: 150 },
          onFail: { text: 'Um estilhaço pesado atinge seu ombro em meio à poeira espessa (-6 PV).', hpDelta: -6, xp: 70 }
        },
        {
          id: 'correr_sob_pedras',
          title: 'Arrancar em disparada pela passagem',
          type: 'skill',
          skill: 'atletismo',
          dcOffset: 11,
          desc: 'Usa força e velocidade para cruzar o trecho antes do desabamento.',
          onSuccess: { text: 'Você cruza o arco no instante em que os blocos selam o trecho atrás de si.', xp: 165 },
          onFail: { text: 'Seu pé desliza no cascalho e uma pedra acerta suas costelas (-5 PV).', hpDelta: -5, xp: 70 }
        }
      ]
    },
    {
      id: 'dardos_parede',
      title: 'Sarcófago de Dardos',
      text: 'Ao contornar um sarcófago de pedra, dezenas de pequenos orifícios se abrem nas paredes laterais. O chiado de ar comprimido corta o silêncio!',
      choices: [
        {
          id: 'desviar_dardos',
          title: 'Abaixar e rolar entre os disparos',
          type: 'save',
          save: 'ref',
          dcOffset: 11,
          desc: 'Teste de Reflexos para evitar os dardos envenenados.',
          onSuccess: { text: 'Os dardos cravam-se na parede oposta enquanto você passa ileso!', xp: 145 },
          onFail: { text: 'Um dardo fino raspa seu antebraço, espalhando um frio entorpecente (-5 PV).', hpDelta: -5, diseaseId: 'tremor_palido', xp: 70 }
        },
        {
          id: 'bloquear_fendas',
          title: 'Desativar o gatilho lateral',
          type: 'skill',
          skill: 'ladinagem',
          dcOffset: 10,
          desc: 'Interrompe a válvula de pressão antes da próxima descarga.',
          onSuccess: { text: 'Você trava o pino de cobre e recolhe pontas finas de bom valor.', gold: 20, xp: 170 },
          onFail: { text: 'Um dardo atrasado espeta sua mão antes do encaixe fechar (-4 PV).', hpDelta: -4, xp: 65 }
        }
      ]
    },
    {
      id: 'gelo_arcano',
      title: 'Corredor do Gelo Arcano',
      text: 'Uma neblina azulada desliza pelo piso e congela o ar em segundos. Cristais pontiagudos avançam pelas paredes ameaçando prender seus movimentos.',
      choices: [
        {
          id: 'resistir_frio_arcano',
          title: 'Suportar o frio cortante e avançar',
          type: 'save',
          save: 'fort',
          dcOffset: 11,
          desc: 'Teste de Fortitude contra o congelamento súbito.',
          onSuccess: { text: 'Seu fôlego firme rompe a geada e você alcança o ar menos frio adiante.', xp: 150 },
          onFail: { text: 'O frio penetra fundo nos ossos e deixa uma febre persistente (-5 PV).', hpDelta: -5, diseaseId: 'febre_catacumbas', xp: 70 }
        },
        {
          id: 'dissipar_geada',
          title: 'Dissipar o foco do encantamento',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 11,
          desc: 'Desestabiliza a runa responsável pelo vento gélido.',
          onSuccess: { text: 'O gelo estala e recua em névoa calma, liberando passagem segura!', xp: 180 },
          onFail: { text: 'Uma lasca de gelo salta do selo e corta seu rosto (-4 PV).', hpDelta: -4, xp: 70 }
        }
      ]
    },
    {
      id: 'areia_movedica',
      title: 'Poço de Lama e Cinzas',
      text: 'A camada de cinza seca se rompe sob seus pés, revelando um atoleiro escuro e pesado que puxa suas botas para baixo a cada movimento brusco.',
      choices: [
        {
          id: 'escalar_margem',
          title: 'Firmar os braços e escalar a margem',
          type: 'skill',
          skill: 'atletismo',
          dcOffset: 11,
          desc: 'Usa força bruta para sair antes de afundar mais.',
          onSuccess: { text: 'Você se prende a uma raiz de pedra e arranca o corpo da lama com vigor!', xp: 155 },
          onFail: { text: 'O esforço esgota seu fôlego e o lodo frio machuca seu tornozelo (-4 PV).', hpDelta: -4, xp: 70 }
        },
        {
          id: 'ler_terreno_firme',
          title: 'Achar as lajes firmes sob a cinza',
          type: 'skill',
          skill: 'sobrevivencia',
          dcOffset: 10,
          desc: 'Reconhece onde o solo ainda sustenta seu peso.',
          onSuccess: { text: 'Você pisa apenas sobre as pedras ocultas e cruza o poço sem afundar.', xp: 165 },
          onFail: { text: 'Um passo falso afunda sua bota até o joelho, custando tempo e vigor (-3 PV).', hpDelta: -3, xp: 65 }
        }
      ]
    }
  ];

  // Santuários / Acampamentos
  const SHRINES = [
    {
      id: 'fonte_prata',
      title: 'Fonte da Água Clara',
      text: 'Um fio de água pura brota de uma bacia de pedra intocada pelo tempo. O silêncio aqui é calmo e seguro — perfeito para recuperar o fôlego.',
      choices: [
        {
          id: 'descansar_fonte',
          title: 'Beber da fonte e cuidar dos ferimentos',
          type: 'safe',
          desc: 'Recupera boa parte dos PV e recarrega suas habilidades de classe.',
          onSuccess: {
            text: 'A água fria renova seu vigor, purifica doenças e restaura seu descanso. Você amarra bandagens e recupera o fôlego.',
            healFullFraction: 0.55,
            restoreSpecial: true,
            cureDisease: true,
            energyDelta: 45,
            hungerDelta: 20,
            xp: 80
          }
        },
        {
          id: 'meditar_fonte',
          title: 'Meditar e aguçar os sentidos',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 10,
          desc: 'Usa a calma do local para mapear pistas e ganhar bênção.',
          onSuccess: {
            text: 'Na quietude, você escuta os ecos das câmaras vizinhas e recupera parte das forças com clareza mental.',
            healFullFraction: 0.35,
            restoreSpecial: true,
            xp: 150,
            flag: 'blessed'
          },
          onFail: {
            text: 'Você descansa um pouco, mas os pensamentos continuam inquietos.',
            healFullFraction: 0.3,
            restoreSpecial: true,
            xp: 70
          }
        }
      ]
    },
    {
      id: 'capela_velas',
      title: 'Capela das Velas Silenciosas',
      text: 'Dezenas de velas baixas ardem sem vento diante de um altar gasto. A cera quente perfuma o ar frio, afastando qualquer sensação de ameaça.',
      choices: [
        {
          id: 'orar_capela',
          title: 'Descansar sob a luz das velas',
          type: 'safe',
          desc: 'Recupera vigor, purifica doenças e recarrega suas habilidades.',
          onSuccess: {
            text: 'O silêncio acolhedor renova suas forças e limpa o cansaço acumulado nas galerias.',
            healFullFraction: 0.5,
            restoreSpecial: true,
            cureDisease: true,
            energyDelta: 35,
            xp: 85
          }
        },
        {
          id: 'acender_vela_oferta',
          title: 'Acender uma vela e focar a mente',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 10,
          desc: 'Alinha sua energia à chama calma do santuário.',
          onSuccess: {
            text: 'A chama cresce por um instante e uma bênção serena envolve sua caminhada.',
            healFullFraction: 0.35,
            restoreSpecial: true,
            flag: 'blessed',
            xp: 150
          },
          onFail: {
            text: 'A vela hesita, mas o repouso ainda devolve boa parte do seu fôlego.',
            healFullFraction: 0.3,
            restoreSpecial: true,
            xp: 70
          }
        }
      ]
    },
    {
      id: 'fogueira_patrulheiros',
      title: 'Fogueira de Patrulheiros',
      text: 'Brasas ainda vivas crepitam em um círculo de pedras. Alguém deixou lenha seca e um abrigo simples contra a corrente de ar.',
      choices: [
        {
          id: 'aquecer_fogueira',
          title: 'Aquecer-se e preparar uma refeição',
          type: 'safe',
          desc: 'Recupera vida, energia, sacia parte da fome e rende 1 Ração.',
          onSuccess: {
            text: 'O calor espanta o frio dos ossos. Você come algo quente e separa uma ração para o caminho.',
            healFullFraction: 0.45,
            restoreSpecial: true,
            energyDelta: 45,
            hungerDelta: 30,
            rations: 1,
            xp: 80
          }
        },
        {
          id: 'revisar_mapa_patrulha',
          title: 'Estudar marcas deixadas pelos patrulheiros',
          type: 'skill',
          skill: 'sobrevivencia',
          dcOffset: 10,
          desc: 'Busca sinais de rotas seguras e suprimentos esquecidos.',
          onSuccess: {
            text: 'Você entende os avisos riscados nas pedras e ainda recolhe uma tocha seca perto da lenha.',
            healFullFraction: 0.3,
            restoreSpecial: true,
            torches: 1,
            flag: 'scouted_ahead',
            xp: 145
          },
          onFail: {
            text: 'As marcas estão gastas demais, mas o descanso junto às brasas ajuda bastante.',
            healFullFraction: 0.3,
            restoreSpecial: true,
            xp: 70
          }
        }
      ]
    },
    {
      id: 'circulo_runico',
      title: 'Círculo Rúnico Sereno',
      text: 'Um anel de runas azuis pulsa devagar no centro da sala. Não há ameaça ali — apenas uma cadência antiga que acalma a respiração.',
      choices: [
        {
          id: 'repousar_circulo',
          title: 'Sentar-se dentro do círculo para descansar',
          type: 'safe',
          desc: 'Recupera boa parte da vida, energia e habilidades de classe.',
          onSuccess: {
            text: 'A luz suave envolve seus ombros, devolvendo vigor e clareza para o próximo trecho.',
            healFullFraction: 0.5,
            restoreSpecial: true,
            energyDelta: 40,
            xp: 90
          }
        },
        {
          id: 'canalizar_circulo',
          title: 'Canalizar a energia do anel rúnico',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 11,
          desc: 'Tenta absorver uma bênção duradoura das runas.',
          onSuccess: {
            text: 'As runas respondem em harmonia, renovando suas forças e protegendo seu destino.',
            healFullFraction: 0.4,
            restoreSpecial: true,
            flag: 'blessed',
            xp: 165
          },
          onFail: {
            text: 'A energia escapa em faíscas calmas, mas o repouso ainda revigora seu corpo.',
            healFullFraction: 0.3,
            restoreSpecial: true,
            xp: 75
          }
        }
      ]
    },
    {
      id: 'jardim_ervas',
      title: 'Jardim de Ervas Subterrâneas',
      text: 'Sob uma fenda estreita por onde escorre umidade, folhas pálidas e musgos aromáticos formam um recanto inesperadamente vivo.',
      choices: [
        {
          id: 'descansar_jardim',
          title: 'Fazer curativos e descansar no jardim',
          type: 'safe',
          desc: 'Recupera vigor, purifica doenças e alivia parte da fome.',
          onSuccess: {
            text: 'As folhas frescas acalmam seus ferimentos e o cheiro úmido renova seu fôlego.',
            healFullFraction: 0.45,
            restoreSpecial: true,
            cureDisease: true,
            hungerDelta: 20,
            energyDelta: 35,
            xp: 85
          }
        },
        {
          id: 'colher_ervas_raras',
          title: 'Colher ervas para preparar uma poção',
          type: 'skill',
          skill: 'cura',
          dcOffset: 10,
          desc: 'Seleciona as folhas mais potentes sem danificar o broto.',
          onSuccess: {
            text: 'Você prepara um tônico concentrado e purifica seu organismo com o aroma medicinal!',
            healFullFraction: 0.3,
            potions: 1,
            cureDisease: true,
            xp: 155
          },
          onFail: {
            text: 'As folhas amargas não bastam para um frasco, mas ainda ajudam a fechar ferimentos leves.',
            healFullFraction: 0.3,
            restoreSpecial: true,
            xp: 70
          }
        }
      ]
    }
  ];

  // Mercador Errante
  const MERCHANTS = [
    {
      id: 'mercador_mascarado',
      title: 'O Mascate das Profundezas',
      text: 'Sentado sobre um baú de ferro, um viajante de capuz oferece itens sob uma lanterna de latão: "Ouro não pesa menos que aço, mas pode salvar sua linhagem hoje."',
      choices: [
        {
          id: 'comprar_tochas',
          title: 'Comprar 2 Tochas (6 PO)',
          type: 'buy',
          cost: 6,
          desc: 'Essencial para enxergar o caminho em cavernas e locais escuros.',
          onSuccess: { text: 'O mascate lhe entrega duas tochas embebidas em breu (+2 Tochas).', torches: 2 }
        },
        {
          id: 'comprar_racoes',
          title: 'Comprar 3 Rações de Viagem (10 PO)',
          type: 'buy',
          cost: 10,
          desc: 'Essencial para matar a fome e acampar em segurança.',
          onSuccess: { text: 'O mascate entrega três pacotes de carne seca e pão duro (+3 Rações).', rations: 3 }
        },
        {
          id: 'comprar_pocao',
          title: 'Comprar Poção de Cura (20 PO)',
          type: 'buy',
          cost: 20,
          desc: 'Adiciona +1 Poção de Cura ao seu inventário.',
          onSuccess: { text: 'Você guarda o frasco rubi no cinto. "Bom negócio, aventureiro."', potions: 1 }
        },
        {
          id: 'afiar_arma',
          title: 'Runa de Afiação / Proteção (40 PO)',
          type: 'buy',
          cost: 40,
          desc: 'Concede +1 permanente de ataque/dano nesta jornada.',
          onSuccess: { text: 'O mascate passa uma pedra rúnica pela sua arma, deixando um brilho metálico duradouro (+1 ataque e dano).', weaponBonus: 1, xp: 80 }
        },
        {
          id: 'conversar_rumores',
          title: 'Trocar histórias por rumores',
          type: 'skill',
          skill: 'diplomacia',
          dcOffset: 10,
          desc: 'Conversa gratuitamente para descobrir pistas sobre o guardião.',
          onSuccess: { text: 'Simpatizando com você, o mascate cochicha uma brecha na guarda do chefe final!', xp: 120, flag: 'known_weakness' },
          onFail: { text: '"Sem moedas, sem segredos", diz ele com um sorriso sob o capuz.', xp: 40 }
        }
      ]
    },
    {
      id: 'ferreiro_errante',
      title: 'Ferreiro Errante da Bigorna Portátil',
      text: 'Junto a um braseiro compacto, um anão coberto de fuligem martela uma tira de ferro. "Aço cansado quebra na pior hora. Quer reforçar seu equipamento antes de seguir?"',
      choices: [
        {
          id: 'ferreiro_afiar',
          title: 'Afiar e temperar sua arma (35 PO)',
          type: 'buy',
          cost: 35,
          desc: 'Concede +1 permanente em ataque e dano nesta jornada.',
          onSuccess: { text: 'O ferreiro passa a lâmina no óleo quente e devolve um fio impecável (+1 ataque e dano).', weaponBonus: 1, xp: 75 }
        },
        {
          id: 'ferreiro_reforcar_armadura',
          title: 'Reforçar sua armadura (35 PO)',
          type: 'buy',
          cost: 35,
          desc: 'Concede +1 permanente na CA nesta jornada.',
          onSuccess: { text: 'Fivelas firmes e chapas ajustadas deixam sua defesa bem mais sólida (+1 CA).', armorBonus: 1, xp: 75 }
        },
        {
          id: 'ferreiro_tochas',
          title: 'Comprar 2 Tochas reforçadas (6 PO)',
          type: 'buy',
          cost: 6,
          desc: 'Garante luz estável nas galerias mais escuras.',
          onSuccess: { text: 'Ele lhe entrega duas tochas pesadas embebidas em resina (+2 Tochas).', torches: 2 }
        },
        {
          id: 'ferreiro_conversar',
          title: 'Bater papo sobre estradas e forjas',
          type: 'skill',
          skill: 'diplomacia',
          dcOffset: 10,
          desc: 'Tenta ganhar a simpatia do artesão sem gastar ouro.',
          onSuccess: { text: 'Rindo alto, ele paga um pequeno desconto em moedas de cobre pelas boas histórias.', gold: 15, xp: 110 },
          onFail: { text: 'Ele resmunga de volta ao martelo, sem muito tempo para conversa.', xp: 40 }
        }
      ]
    },
    {
      id: 'alquimista_encapuzado',
      title: 'Alquimista Encapuzado',
      text: 'Frascos de vidro colorido tilintam em um alforje de couro gasto. Uma voz rouca surge sob o capuz: "Cura, antídoto ou mantimento — o que falta na sua mochila?"',
      choices: [
        {
          id: 'alquimista_pocao',
          title: 'Comprar Poção de Cura (18 PO)',
          type: 'buy',
          cost: 18,
          desc: 'Adiciona +1 Poção de Cura ao seu inventário.',
          onSuccess: { text: 'Você guarda o frasco quente junto ao cinto (+1 Poção).', potions: 1 }
        },
        {
          id: 'alquimista_antidoto',
          title: 'Comprar Elixir Purificador (14 PO)',
          type: 'buy',
          cost: 14,
          desc: 'Cura doenças ativas e recupera parte da vitalidade.',
          onSuccess: { text: 'O líquido amargo corta o mal-estar imediatamente e aquece seu peito.', cureDisease: true, hpDelta: 6, xp: 60 }
        },
        {
          id: 'alquimista_racoes',
          title: 'Comprar 3 Rações secas (9 PO)',
          type: 'buy',
          cost: 9,
          desc: 'Mantimentos leves para longas travessias.',
          onSuccess: { text: 'Você recebe três pacotes bem vedados (+3 Rações).', rations: 3 }
        },
        {
          id: 'alquimista_trocar_receita',
          title: 'Trocar conhecimentos medicinais',
          type: 'skill',
          skill: 'cura',
          dcOffset: 11,
          desc: 'Compartilha técnicas de preparo em troca de uma amostra.',
          onSuccess: { text: 'Impressionado com sua prática, o alquimista cede um frasco recém-destilado!', potions: 1, xp: 130 },
          onFail: { text: 'Ele balança a cabeça: "Ainda falta firmeza no preparo."', xp: 40 }
        }
      ]
    },
    {
      id: 'colecionador_reliquias',
      title: 'Colecionador de Relíquias',
      text: 'Entre mantos dobrados e lanternas opacas, um viajante de luvas finas cataloga medalhões antigos. "Cada corredor guarda uma memória. Posso vender a peça certa pelo preço justo."',
      choices: [
        {
          id: 'colecionador_amuleto',
          title: 'Comprar Amuleto Antigo (40 PO)',
          type: 'buy',
          cost: 40,
          desc: 'Concede +1 na CA e bênção protetora nesta jornada.',
          onSuccess: { text: 'O medalhão esfria contra seu peito, irradiando uma defesa sutil (+1 CA).', armorBonus: 1, flag: 'blessed', xp: 85 }
        },
        {
          id: 'colecionador_pocao',
          title: 'Comprar Poção Antiga (22 PO)',
          type: 'buy',
          cost: 22,
          desc: 'Adiciona +1 Poção de Cura ao inventário.',
          onSuccess: { text: 'Apesar do lacre antigo, o líquido brilha com vigor (+1 Poção).', potions: 1 }
        },
        {
          id: 'colecionador_mapa',
          title: 'Comprar Pergaminho de Rota (15 PO)',
          type: 'buy',
          cost: 15,
          desc: 'Mapeia o caminho adiante e inclui 1 Tocha.',
          onSuccess: { text: 'As anotações revelam passagens menos vigiadas e vêm acompanhadas de uma tocha seca.', flag: 'scouted_ahead', torches: 1, xp: 90 }
        },
        {
          id: 'colecionador_avaliar',
          title: 'Avaliar uma peça misteriosa da mesa',
          type: 'skill',
          skill: 'arcano',
          dcOffset: 11,
          desc: 'Identifica a origem mágica de um artefato exposto.',
          onSuccess: { text: 'A leitura precisa impressiona o colecionador, que revela uma fraqueza do guardião final!', flag: 'known_weakness', xp: 135 },
          onFail: { text: 'O símbolo escapa da sua memória e o colecionador guarda a peça em silêncio.', xp: 45 }
        }
      ]
    }
  ];

  // Baralho do Modo "VIDA COMUM" (quando o jogador escolhe acordar como uma pessoa normal!)
  const ORDINARY_LIFE_CHAPTERS = [
    {
      id: 'despertar',
      title: 'Uma Manhã Comum',
      subtitle: 'Nível 0 — Plebeu • Sem masmorras, sem iniciativa',
      text: 'Você acorda com o cheiro de pão assando e o canto distante de um galo. Não há lâminas afiadas junto à cama, nem monstros esperando atrás da porta. Pela janela de madeira, a vila desperta em paz. O que você decide fazer da sua vida?',
      choices: [
        {
          id: 'taverna',
          title: 'Trabalhar e erguer uma Taverna',
          desc: 'Ouvir histórias de viajantes sem precisar arriscar a própria pele.',
          next: 'taverna_2',
          lifeTag: 'Taverneiro'
        },
        {
          id: 'forja',
          title: 'Aprender o ofício da Forja',
          desc: 'Moldar aço, ferraduras e boas lâminas com as próprias mãos.',
          next: 'forja_2',
          lifeTag: 'Ferreiro'
        },
        {
          id: 'biblioteca',
          title: 'Tornar-se Escriba na Biblioteca',
          desc: 'Catalogar mapas antigos, lendas e árvores genealógicas de heróis.',
          next: 'biblioteca_2',
          lifeTag: 'Escriba'
        },
        {
          id: 'estrada_mercador',
          title: 'Viajar como Mercador de Estradas',
          desc: 'Conhecer cidades livres negociando especiarias e curiosidades.',
          next: 'mercador_2',
          lifeTag: 'Mercador'
        }
      ]
    },
    {
      id: 'taverna_2',
      title: 'A Taverna do Caminho Calmo',
      subtitle: 'Anos se passam em boa companhia',
      text: 'Sua taverna se torna o ponto favorito da região. Em uma noite chuvosa de inverno, um grupo de jovens aventureiros entra encharcado, discutindo sobre um mapa desenhado às pressas em um guardanapo.',
      choices: [
        {
          id: 'servir_conselho',
          title: 'Servir ensopado quente e dar um conselho sábio',
          desc: 'Construir uma vida longa, próspera e respeitada na vila.',
          next: 'epilogo_paz',
          endingText: 'Você viveu uma vida plena como anfitrião de lendas. Sua taverna prosperou por gerações, e ninguém jamais esqueceu o calor da sua lareira.'
        },
        {
          id: 'pegar_espada',
          title: 'Arrumar a mochila e ir ao quadro de contratos',
          desc: 'Leva 3 Rações, 1 Poção e 15 PO da taverna para iniciar uma aventura real!',
          next: 'taverna_chamado',
          originBonus: { label: 'Ex-Taverneiro', rations: 3, potions: 1, gold: 15 }
        }
      ]
    },
    {
      id: 'forja_2',
      title: 'O Som do Martelo na Bigorna',
      subtitle: 'Anos de trabalho honesto e mãos calejadas',
      text: 'Você se tornou o melhor ferreiro do condado. Um dia, encontra no fundo da oficina um metal estranho trazido por um minerador — perfeito para forjar uma espada digna de heróis ou ferramentas que alimentarão a vila inteira.',
      choices: [
        {
          id: 'forjar_ferramentas',
          title: 'Forjar arados e ferramentas para a comunidade',
          desc: 'Escolher a prosperidade silenciosa e formar uma família em paz.',
          next: 'epilogo_paz',
          endingText: 'Suas mãos construíram casas, colheitas e pontes. Você envelheceu cercado de amigos e netos, provando que nem todo herói precisa empunhar uma espada.'
        },
        {
          id: 'forjar_espada_partir',
          title: 'Forjar uma lâmina para si e ir à Taverna',
          desc: 'Forja sua própria Lâmina da Bigorna (1d8) + 1 Tocha e segue para a Taverna atrás de aventura!',
          next: 'taverna_chamado',
          originBonus: {
            label: 'Ex-Ferreiro',
            weapon: { name: 'Lâmina da Bigorna', die: 8, ability: 'str', bonus: 0 },
            torches: 1,
            rations: 1
          }
        }
      ]
    },
    {
      id: 'biblioteca_2',
      title: 'Entre Pergaminhos e Tinta Fresca',
      subtitle: 'Guardião das memórias esquecidas',
      text: 'Nos arquivos da cidade, você descobre crônicas de antigas linhagens que exploraram ruínas esquecidas. Uma página em branco no final do livro parece esperar um novo nome.',
      choices: [
        {
          id: 'escrever_historia',
          title: 'Dedicar a vida a registrar a história do mundo',
          desc: 'Tornar-se um estudioso respeitado, vivendo em serenidade entre livros.',
          next: 'epilogo_paz',
          endingText: 'Seus livros foram copiados em sete reinos. Você viveu uma vida serena, sábia e feliz, lembrado como o cronista que preservou a memória de tantos destinos.'
        },
        {
          id: 'fechar_livro_partir',
          title: 'Copiar o mapa e seguir para a Taverna',
          desc: 'Leva 1 Tocha, anotações antigas (+2 Arcano) e parte para a aventura real!',
          next: 'taverna_chamado',
          originBonus: { label: 'Ex-Escriba', torches: 1, skillBoost: 'arcano', rations: 1 }
        }
      ]
    },
    {
      id: 'mercador_2',
      title: 'Caravanas sob o Céu Aberto',
      subtitle: 'Horizontes sem monstros, apenas estradas',
      text: 'De porto em porto, você acumula moedas, amizades e histórias curiosas. Em uma encruzilhada ensolarada, uma estrada leva ao litoral tranquilo onde você sempre sonhou comprar uma casa; a outra aponta para a taverna da fronteira.',
      choices: [
        {
          id: 'casa_litoral',
          title: 'Comprar a casa no litoral e descansar',
          desc: 'Encerrar a jornada com o som das ondas e paz de espírito.',
          next: 'epilogo_paz',
          endingText: 'Você se aposentou diante do mar, com boas lembranças, amigos em cada porto e nenhuma cicatriz desnecessária. Uma vida verdadeiramente bem vivida.'
        },
        {
          id: 'explorar_ruinas',
          title: 'Entrar na Taverna da Fronteira com seus suprimentos',
          desc: 'Leva 35 PO, 2 Rações e 1 Tocha para começar sua própria expedição!',
          next: 'taverna_chamado',
          originBonus: { label: 'Ex-Mercador', gold: 35, rations: 2, torches: 1 }
        }
      ]
    },
    {
      id: 'taverna_chamado',
      title: 'A Taverna da Fronteira',
      subtitle: 'O ponto de partida dos aventureiros',
      text: 'Você empurra as portas de madeira da taverna. O cheiro de ensopado e lenha queimando preenche o salão. Junto à lareira, um velho batedor estende três mapas rasgados sobre a mesa e murmura: "Quem tiver coragem de atravessar estes corredores volta com glória... ou entra para a história da sua família."',
      choices: [
        {
          id: 'partir_aventura_agora',
          title: 'Aceitar o chamado e partir para o Mapa',
          desc: 'Entra imediatamente no primeiro andar com o equipamento e experiência do seu ofício!',
          action: 'launch_adventure_from_tavern'
        },
        {
          id: 'criar_vinculo_luta',
          title: 'Criar vínculo com um companheiro e sair para a luta',
          desc: 'Firma aliança com um viajante na taverna (+1 em Ataque/Dano pelo vínculo) e parte imediatamente para a batalha!',
          action: 'launch_adventure_with_bond'
        },
        {
          id: 'comprar_bebida_rumores',
          title: 'Ouvir rumores no balcão antes de partir',
          desc: 'Anota pistas sobre o guardião final (vantagem contra o chefe) e parte para a aventura!',
          action: 'launch_adventure_with_rumor'
        }
      ]
    }
  ];

  // Eventos contínuos de Vida Comum (envelhece ano a ano, acumula perícias reais até morrer ou partir!)
  const ORDINARY_LIFE_EVENTS = [
    {
      id: 'feira_encontro',
      title: 'A Feira de Outono na Vila',
      text: 'A praça está cheia de bandeiras coloridas, músicos e barracas de frutas. Entre a multidão, alguém que você admira há meses sorri em sua direção enquanto um batedor veterano conversa perto da taverna.',
      choices: [
        {
          id: 'criar_laco_amor',
          title: 'Aproximar-se e construir uma família',
          desc: 'Avança 6 anos. Firma um vínculo duradouro, nascem filhos e você absorve +1 Diplomacia.',
          years: 6,
          goldDelta: 10,
          skillGain: { id: 'diplomacia', amount: 1 },
          storyBeat: 'Conheceu um grande amor na Feira de Outono e construiu um lar acolhedor na vila.',
          deed: 'Construiu uma família na vila'
        },
        {
          id: 'trabalhar_feira',
          title: 'Negociar com caravanas e expandir seu ofício',
          desc: 'Avança 5 anos. Ganha +30 PO e absorve +2 em Diplomacia & Blefar.',
          years: 5,
          goldDelta: 30,
          skillGain: { id: 'diplomacia', amount: 2 },
          storyBeat: 'Expandiu seu ofício negociando com caravanas na Feira de Outono, tornando-se referência na região.'
        },
        {
          id: 'ouvir_taverna',
          title: 'Sentar na Taverna da Fronteira',
          desc: 'Entra na taverna para ouvir contratos ou formar vínculo e partir para a luta.',
          nextChapterId: 'taverna_chamado'
        }
      ]
    },
    {
      id: 'inverno_rigoroso',
      title: 'O Inverno das Geadas Longas',
      text: 'A neve bloqueia as estradas por semanas e uma febre fria começa a circular entre os vizinhos. As reservas de lenha e comida estão baixas.',
      choices: [
        {
          id: 'ajudar_vizinhos',
          title: 'Dividir lenha e cuidar dos doentes da vila',
          desc: 'Avança 5 anos. Absorve +2 em Cura, mas há risco de adoecer no frio.',
          years: 5,
          riskDisease: 0.22,
          skillGain: { id: 'cura', amount: 2 },
          storyBeat: 'No Inverno das Geadas Longas, dividiu lenha e cuidou dos enfermos da comunidade.',
          deed: 'Salvou vizinhos no Grande Inverno'
        },
        {
          id: 'proteger_casa',
          title: 'Cortar lenha na mata e reforçar o telhado',
          desc: 'Avança 6 anos com segurança. Absorve +1 Atletismo e +1 Sobrevivência.',
          years: 6,
          goldDelta: 5,
          skillGain: { id: 'atletismo', amount: 1 },
          skillGain2: { id: 'sobrevivencia', amount: 1 },
          storyBeat: 'Atravessou o inverno rigoroso cortando lenha e fortalecendo o corpo e o abrigo.'
        },
        {
          id: 'ir_taverna_inverno',
          title: 'Buscar calor e rumo na Taverna',
          desc: 'Vai até a taverna onde aventureiros planejam expedições de primavera.',
          nextChapterId: 'taverna_chamado'
        }
      ]
    },
    {
      id: 'aprendiz_oficio',
      title: 'Um Jovem Aprendiz Bate à Porta',
      text: 'Um jovem curioso pede para aprender os segredos do seu trabalho. Ao mesmo tempo, um mercador estrangeiro oferece um livro raro cheio de mapas e runas antigas.',
      choices: [
        {
          id: 'ensinar_aprendiz',
          title: 'Acolher o aprendiz e treinar precisão manual',
          desc: 'Avança 6 anos. Ganha +25 PO e absorve +1 Abrir Fechaduras/Mecanismos e +1 Observar.',
          years: 6,
          goldDelta: 25,
          skillGain: { id: 'ladinagem', amount: 1 },
          skillGain2: { id: 'perceber', amount: 1 },
          storyBeat: 'Formou um aprendiz dedicado, apurando sua própria precisão e olhar atento.',
          deed: 'Formou um aprendiz talentoso'
        },
        {
          id: 'estudar_mapas',
          title: 'Estudar o livro de mapas e símbolos antigos',
          desc: 'Avança 4 anos. Absorve +2 em Conhecimento Arcano.',
          years: 4,
          skillGain: { id: 'arcano', amount: 2 },
          storyBeat: 'Passou anos decifrando mapas antigos e runas de terras esquecidas.'
        },
        {
          id: 'partir_com_aprendiz',
          title: 'Ir à Taverna com o coração inquieto',
          desc: 'Sente que ainda há algo lá fora esperando por você.',
          nextChapterId: 'taverna_chamado'
        }
      ]
    },
    {
      id: 'guarda_vila',
      title: 'A Vigília Noturna na Muralha',
      text: 'Lobos e saqueadores foram vistos rondando a estrada leste. O capitão da milícia pede moradores voluntários para ajudar na vigília ou consertar os portões.',
      choices: [
        {
          id: 'vigilia_olhos',
          title: 'Fazer ronda silenciosa nas torres de vigia',
          desc: 'Avança 5 anos. Absorve +2 em Observar & Ouvir e +1 em Furtividade.',
          years: 5,
          goldDelta: 15,
          skillGain: { id: 'perceber', amount: 2 },
          skillGain2: { id: 'furtividade', amount: 1 },
          storyBeat: 'Serviu na vigília noturna da vila, aprendendo a ler cada ruído na escuridão.',
          deed: 'Protegeu a muralha da vila'
        },
        {
          id: 'reforcar_portoes',
          title: 'Trabalhar nos portões e carregar vigas de carvalho',
          desc: 'Avança 5 anos. Absorve +2 em Atletismo / Escalar.',
          years: 5,
          goldDelta: 18,
          skillGain: { id: 'atletismo', amount: 2 },
          storyBeat: 'Ergueu defesas sólidas nos portões da vila, ganhando vigor físico notável.'
        },
        {
          id: 'ir_taverna_vigilia',
          title: 'Trocar a ronda pela Taverna da Fronteira',
          desc: 'Decide caçar a ameaça direto na fonte em vez de esperar atrás do muro.',
          nextChapterId: 'taverna_chamado'
        }
      ]
    },
    {
      id: 'relojoeiro_mecanismos',
      title: 'A Oficina do Velho Relojoeiro',
      text: 'O relojoeiro da vila está ficando sem vista e precisa de mãos firmes para desmontar fechaduras antigas, engrenagens de latão e cofres emperrados.',
      choices: [
        {
          id: 'aprender_engrenagens',
          title: 'Ajudar na oficina e aprender fechaduras e travas',
          desc: 'Avança 5 anos. Ganha +20 PO e absorve +2 em Abrir Fechaduras / Armadilhas.',
          years: 5,
          goldDelta: 20,
          skillGain: { id: 'ladinagem', amount: 2 },
          storyBeat: 'Aprendeu os segredos de fechaduras e engrenagens finas na oficina do relojoeiro.',
          deed: 'Dominou a arte dos mecanismos'
        },
        {
          id: 'rastrear_pecas',
          title: 'Explorar trilhas antigas buscando metais raros',
          desc: 'Avança 5 anos. Absorve +2 em Sobrevivência e encontra 1 Tocha.',
          years: 5,
          torches: 1,
          skillGain: { id: 'sobrevivencia', amount: 2 },
          storyBeat: 'Percorreu trilhas esquecidas atrás de ligas metálicas, dominando a vida ao ar livre.'
        },
        {
          id: 'ir_taverna_relogio',
          title: 'Levar suas ferramentas até a Taverna',
          desc: 'Mãos hábeis sempre têm lugar em expedições de verdade.',
          nextChapterId: 'taverna_chamado'
        }
      ]
    },
    {
      id: 'praga_estradas',
      title: 'Sombras e Febre nas Estradas',
      text: 'Caravanas trazem notícias de uma febre persistente vindo do sul. Alguns fecham as portas; outros preparam ervas medicinais ou se retiram para o campo.',
      choices: [
        {
          id: 'preparar_remedios',
          title: 'Ajudar na botica preparando tônicos e cataplasmas',
          desc: 'Avança 5 anos. Ganha 1 Poção e absorve +2 em Cura (pequeno risco de contágio).',
          years: 5,
          potions: 1,
          riskDisease: 0.18,
          skillGain: { id: 'cura', amount: 2 },
          storyBeat: 'Ajudou a conter a febre do sul preparando tônicos e aprendendo alquimia medicinal.',
          deed: 'Ajudou a conter a febre do sul'
        },
        {
          id: 'isolar_campo',
          title: 'Viver no campo caçando e colhendo ervas',
          desc: 'Avança 6 anos em paz. Ganha +2 Rações e absorve +2 em Sobrevivência.',
          years: 6,
          rations: 2,
          skillGain: { id: 'sobrevivencia', amount: 2 },
          storyBeat: 'Viveu anos serenos cultivando a terra e aprendendo a sobreviver da natureza.'
        },
        {
          id: 'ir_taverna_praga',
          title: 'Ir à Taverna investigar a origem do mal',
          desc: 'Decide parar de esperar e partir para a ação.',
          nextChapterId: 'taverna_chamado'
        }
      ]
    },
    {
      id: 'conselho_anciaos',
      title: 'O Conselho dos Anciãos da Vila',
      text: 'Sua experiência já é conhecida por todos. Os anciãos convidam você para mediar uma disputa de terras entre fazendeiros ou investigar boatos de contrabando no cais.',
      choices: [
        {
          id: 'mediar_disputa',
          title: 'Mediar o acordo com sabedoria e retórica',
          desc: 'Avança 6 anos. Ganha +25 PO e absorve +2 em Diplomacia & Blefar.',
          years: 6,
          goldDelta: 25,
          skillGain: { id: 'diplomacia', amount: 2 },
          storyBeat: 'Mediou com justiça uma disputa histórica de terras, ganhando respeito em todo o condado.',
          deed: 'Tornou-se conselheiro respeitado'
        },
        {
          id: 'investigar_cais',
          title: 'Espionar os contrabandistas nas sombras do cais',
          desc: 'Avança 5 anos. Absorve +2 em Furtividade e +1 em Observar & Ouvir.',
          years: 5,
          goldDelta: 20,
          skillGain: { id: 'furtividade', amount: 2 },
          skillGain2: { id: 'perceber', amount: 1 },
          storyBeat: 'Desmascarou contrabandistas no cais movendo-se sem ser visto pelas sombras.'
        },
        {
          id: 'ultima_chama',
          title: 'Entrar na Taverna para uma última grande jornada',
          desc: 'Mesmo com a bagagem dos anos, decide usar tudo o que aprendeu em uma aventura real!',
          nextChapterId: 'taverna_chamado'
        }
      ]
    }
  ];

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateRoomIdentity(theme, cell) {
    if (cell.roomTitle) return;
    const prefix = pickRandom(theme.roomPrefixes);
    const suffix = pickRandom(theme.roomSuffixes);
    cell.roomTitle = `${prefix} ${suffix}`;
    cell.roomFlavor = pickRandom(theme.atmospheres);
  }

  // Eventos específicos de Biomas a Céu Aberto (Estrada, Floresta, Pântano, Deserto)
  const BIOME_EVENTS = {
    estrada: [
      {
        id: 'emboscada_caravana_real',
        signatureEncounter: true,
        title: 'Emboscada da Caravana Real!',
        tag: 'Encontro Aleatório • Estrada Real',
        text: 'Na curva da estrada, uma diligência nobre está cercada por salteadores armados! O líder dos bandidos ri com a espada erguida: "Passem o cofre ou ninguém sai desta colina!"',
        choices: [
          {
            id: 'enfrentar_salteadores',
            title: 'Intervir e enfrentar o Líder dos Salteadores!',
            type: 'combat_trigger',
            forcedMonsterId: 'lider_salteadores',
            combatIntro: 'Você salta à frente da diligência! O Líder dos Salteadores abandona o cocheiro e avança contra você!',
            desc: 'Protege a caravana em combate direto para conquistar respeito e recompensa.'
          },
          {
            id: 'negociar_salteadores',
            title: 'Intimidar ou parlamentar com o bando',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 10,
            desc: 'Convence os salteadores de que a escolta real está logo atrás.',
            onSuccess: { text: 'Seu blefe funciona! Os salteadores recuam às pressas e o nobre recompensa você com +30 PO e pistas sobre o chefe da ponte!', gold: 30, flag: 'known_weakness', xp: 165, deed: 'Salvou a Caravana Real na Estrada' },
            onFail: { text: 'O bando não cai no blefe e lança uma flecha antes de dispersar (-4 PV).', hpDelta: -4, xp: 85 }
          },
          {
            id: 'atalho_caravana',
            title: 'Guiar a diligência por um atalho seguro',
            type: 'skill',
            skill: 'perceber',
            dcOffset: 10,
            desc: 'Identifica uma trilha lateral firme para escapar da emboscada.',
            onSuccess: { text: 'Você sinaliza a rota oculta; a caravana escapa ilesa e o cocheiro lhe joga +1 Poção e +2 Rações!', potions: 1, rations: 2, xp: 150 },
            onFail: { text: 'Uma pedra solta atinge seu ombro durante a corrida (-4 PV), mas a caravana consegue passar.', hpDelta: -4, xp: 80 }
          },
          {
            id: 'saquear_bandidos',
            title: 'Esgueirar-se e saquear o baú dos salteadores',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 11,
            desc: 'Aproveita a distração do assalto para roubar o acampamento dos próprios bandidos.',
            onSuccess: { text: 'Enquanto eles olham a diligência, você limpa o baú dos salteadores: equipamento, +40 PO e +1 Tocha!', grantLoot: true, gold: 40, torches: 1, xp: 185, deed: 'Saqueou os próprios salteadores na estrada' },
            onFail: { text: 'Um vigia o nota entre os arbustos e desfere um golpe rápido (-5 PV)!', hpDelta: -5, xp: 85 }
          }
        ]
      },
      {
        id: 'caravana_quebrada',
        title: 'Caravana de Roda Quebrada',
        tag: 'Estrada Real',
        text: 'Uma carroça de mercadores atolou na valeta da estrada. O condutor acena aflito: "Se me ajudar a erguer o eixo antes de anoitecer, divido minhas rações e moedas!"',
        choices: [
          {
            id: 'erguer_eixo',
            title: 'Erguer o eixo da carroça',
            type: 'skill',
            skill: 'atletismo',
            dcOffset: 10,
            desc: 'Usa força para colocar a roda de volta no lugar.',
            onSuccess: { text: 'Com um esforço firme, o eixo encaixa! O mercador agradece com 2 Rações e 25 PO.', rations: 2, gold: 25, xp: 140, deed: 'Socorreu uma caravana na Estrada Real' },
            onFail: { text: 'A madeira escorrega e machuca seu ombro (-3 PV), mas juntos vocês conseguem firmar a roda.', hpDelta: -3, rations: 1, xp: 80 }
          },
          {
            id: 'escoltar_estrada',
            title: 'Vigiar os arredores enquanto consertam',
            type: 'skill',
            skill: 'perceber',
            dcOffset: 10,
            desc: 'Fica de guarda contra salteadores nas colinas.',
            onSuccess: { text: 'Você avista batedores à distância e os afugenta com um grito firme. O condutor lhe dá 1 Tocha e 18 PO.', torches: 1, gold: 18, xp: 130 },
            onFail: { text: 'Nada aparece durante o conserto, e a caravana segue viagem agradecendo sua companhia.', xp: 75 }
          }
        ]
      }
    ],
    floresta: [
      {
        id: 'cacada_selvagem',
        signatureEncounter: true,
        title: 'A Caçada Selvagem na Névoa!',
        tag: 'Encontro Aleatório • Floresta',
        text: 'Trompas de caça ecoam entre os troncos antigos! Um Caçador da Névoa surge sobre uma raiz alta com flecha armada: "Quem invade o território de Espinhonegro paga com sangue ou tributo!"',
        choices: [
          {
            id: 'enfrentar_cacador',
            title: 'Encarar o Caçador da Névoa em combate!',
            type: 'combat_trigger',
            forcedMonsterId: 'cacador_nevoa',
            combatIntro: 'As folhas explodem com o salto do Caçador da Névoa — o duelo sob a copa fechada começa!',
            desc: 'Enfrenta o caçador diretamente para abrir caminho pela mata.'
          },
          {
            id: 'acalmar_feras',
            title: 'Demonstrar respeito pela mata e acalmar os lobos',
            type: 'skill',
            skill: 'sobrevivencia',
            dcOffset: 11,
            desc: 'Usa gestos de patrulheiro para mostrar que não é presa nem inimigo da floresta.',
            onSuccess: { text: 'O caçador abaixa o arco em respeito, entrega +1 Poção de ervas e revela o ponto fraco da Árvore-Sombra!', potions: 1, flag: 'known_weakness', xp: 170, deed: 'Conquistou o respeito da Caçada Selvagem' },
            onFail: { text: 'Um lobo avança rosnando e rasga seu braço (-5 PV) antes do bando sumir na névoa.', hpDelta: -5, xp: 85 }
          },
          {
            id: 'negociar_druida',
            title: 'Oferecer pacto de paz pela passagem',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 10,
            desc: 'Promete derrotar a corrupção no coração da floresta em troca de apoio.',
            onSuccess: { text: 'Convencido da sua causa, o caçador lhe oferece +2 Rações frescas e bênção das folhas (+155 XP).', rations: 2, flag: 'blessed', xp: 155 },
            onFail: { text: 'Ele desconfia de forasteiros e o obriga a recuar sob flechas de aviso (-4 PV).', hpDelta: -4, xp: 80 }
          },
          {
            id: 'camuflar_raizes',
            title: 'Camuflar-se nas raízes e recolher suprimentos',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 11,
            desc: 'Desaparece na bruma e vasculha o alforje abandonado junto às árvores.',
            onSuccess: { text: 'A caçada passa sem vê-lo! Você recolhe equipamento intacto e +38 PO no esconderijo!', grantLoot: true, gold: 38, xp: 185 },
            onFail: { text: 'Um galho seco estala sob sua bota; uma flecha o acerta de raspão (-5 PV)!', hpDelta: -5, xp: 85 }
          }
        ]
      },
      {
        id: 'clareira_ervas',
        title: 'Clareira das Ervas Luminosas',
        tag: 'Floresta',
        text: 'Raios de sol filtram pelas copas iluminando um canteiro de ervas medicinais e rastros frescos de cervo.',
        choices: [
          {
            id: 'colher_ervas',
            title: 'Colher ervas medicinais puras',
            type: 'skill',
            skill: 'cura',
            dcOffset: 10,
            desc: 'Identifica as folhas certas para preparar uma poção natural.',
            onSuccess: { text: 'Você colhe as raízes certas e prepara 1 Poção de Cura fresca!', potions: 1, xp: 140 },
            onFail: { text: 'Algumas folhas eram amargas demais, mas você ainda recupera um pouco de vigor (+3 PV).', hpDelta: 3, xp: 75 }
          },
          {
            id: 'cacar_trilha',
            title: 'Seguir o rastro de caça',
            type: 'skill',
            skill: 'sobrevivencia',
            dcOffset: 10,
            desc: 'Busca alimento fresco para estocar rações.',
            onSuccess: { text: 'Sua caçada silenciosa rende +2 Rações de Viagem!', rations: 2, xp: 145 },
            onFail: { text: 'A presa escapa por entre os arbustos, mas você encontra frutas silvestres (+15% Saciedade).', hungerDelta: 15, xp: 70 }
          }
        ]
      }
    ],
    pantano: [
      {
        id: 'barcaca_contrabandistas',
        signatureEncounter: true,
        title: 'Barcaça de Contrabandistas no Brejo!',
        tag: 'Encontro Aleatório • Pântano',
        text: 'Uma balsa escura com lanternas cobertas desliza pelo canal transportando caixas seladas com cera negra. Um mercenário ergue o arpão da proa: "Você viu demais nas águas turvas!"',
        choices: [
          {
            id: 'abordar_contrabandistas',
            title: 'Saltar na balsa e enfrentar o Contrabandista!',
            type: 'combat_trigger',
            forcedMonsterId: 'contrabandista_brejo',
            combatIntro: 'Você salta sobre as tábuas molhadas da balsa enquanto o Contrabandista do Brejo gira o arpão!',
            desc: 'Combate direto pela carga contrabandeada e pela segurança do rio.'
          },
          {
            id: 'negociar_brejo',
            title: 'Negociar informações sobre a praga do rio',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 11,
            desc: 'Finge ser comprador da capital para arrancar segredos da região.',
            onSuccess: { text: 'O contrabandista confia no seu disfarce, paga +30 PO de "comissão" e revela a fraqueza da criatura do barco afundado!', gold: 30, flag: 'known_weakness', xp: 170, deed: 'Desmascarou contrabandistas no Pântano' },
            onFail: { text: 'Ele percebe a farsa e arremessa um frasco tóxico ao recuar (-5 PV)!', hpDelta: -5, xp: 85 }
          },
          {
            id: 'pescar_caixa_lodo',
            title: 'Puxar uma caixa que caiu no lodo durante a manobra',
            type: 'skill',
            skill: 'atletismo',
            dcOffset: 11,
            desc: 'Usa força para resgatar um caixote antes que afunde no mangue.',
            onSuccess: { text: 'Com um puxão firme, você resgata +1 Poção, +1 Tocha e +25 PO da água turva!', potions: 1, torches: 1, gold: 25, xp: 160 },
            onFail: { text: 'Você escorrega na passarela (-4 PV) e a caixa desaparece no lodo.', hpDelta: -4, xp: 80 }
          },
          {
            id: 'infiltrar_popa',
            title: 'Subir pela popa em silêncio e saquear o baú',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 12,
            desc: 'Aproveita a névoa verde para pegar o saque sem alertar a tripulação.',
            onSuccess: { text: 'Sem fazer marola, você abre o cofre da popa: equipamento valioso, +42 PO e +1 Poção!', grantLoot: true, gold: 42, potions: 1, xp: 190 },
            onFail: { text: 'Um remo acerta seu ombro quando você mergulha de volta para a passarela (-5 PV)!', hpDelta: -5, xp: 85 }
          }
        ]
      },
      {
        id: 'barcaca_lodo',
        title: 'Barcaça Encalhada no Brejo',
        tag: 'Pântano',
        text: 'Meio submersa no lodo, uma barcaça de contrabandistas guarda caixas seladas com cera, cercadas por uma névoa fétida.',
        choices: [
          {
            id: 'resgatar_caixa',
            title: 'Puxar a caixa selada antes que afunde',
            type: 'skill',
            skill: 'atletismo',
            dcOffset: 11,
            desc: 'Arrisca o equilíbrio nas tábuas escorregadias pelo saque.',
            onSuccess: { text: 'Você puxa o baú seco: dentro há equipamento intacto, 1 Tocha e 28 PO!', grantLoot: true, torches: 1, gold: 28, xp: 165 },
            onFail: { text: 'Você escorrega na água turva (-4 PV) e inala o miasma do brejo!', hpDelta: -4, diseaseId: 'febre_catacumbas', xp: 85 }
          },
          {
            id: 'contornar_passarela',
            title: 'Atravessar pelas tábuas secas com calma',
            type: 'safe',
            desc: 'Evita o lodo e preserva sua saúde.',
            onSuccess: { text: 'Você cruza o trecho alagado sem molhar as botas e mantém o fôlego.', xp: 65 }
          }
        ]
      }
    ],
    navio: [
      {
        id: 'navio_pirata',
        signatureEncounter: true,
        title: 'Navio Pirata à Vista!',
        tag: 'Encontro Aleatório • Alto-Mar',
        text: 'Um galeão de velas negras rasga a neblina e lança ganchos de abordagem contra a amurada! O Capitão Corsário salta sobre a balaustrada brandindo seu sabre: "Metade do ouro e das rações, ou o convés vai tingir o mar!"',
        choices: [
          {
            id: 'abordar_piratas',
            title: 'Enfrentar a abordagem pirata no convés!',
            type: 'combat_trigger',
            forcedMonsterId: 'capitao_pirata',
            combatIntro: 'Você saca sua arma enquanto ganchos de ferro estalam na madeira! O Capitão Pirata avança rindo em meio à espuma do mar!',
            desc: 'Encara o Capitão Pirata em combate direto para defender o navio e conquistar o saque.'
          },
          {
            id: 'negociar_capitao',
            title: 'Parlamentar e blefar com o Capitão Corsário',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 11,
            desc: 'Tenta negociar passagem livre, trocar informações marítimas ou intimidar o bando.',
            onSuccess: { text: 'Sua postura firme convence o Capitão de que o combate custaria caro demais. Ele recolhe os ganchos, oferece +30 PO por rumos seguros e revela uma brecha do Guardião dos Mares!', gold: 30, flag: 'known_weakness', xp: 175, deed: 'Negociou de igual para igual com piratas' },
            onFail: { text: 'Os piratas gargalham do blefe e desferem um ataque rápido antes de recuar com um barril (-5 PV).', hpDelta: -5, xp: 90 }
          },
          {
            id: 'manobrar_neblina',
            title: 'Cortar os ganchos e manobrar pela neblina',
            type: 'skill',
            skill: 'perceber',
            dcOffset: 10,
            desc: 'Lê a correnteza e o vento para escapar do galeão negro sem batalha.',
            onSuccess: { text: 'Você corta as cordas no momento exato! O navio desliza pela neblina e ainda pesca um caixote solto (+1 Poção e +1 Ração).', potions: 1, rations: 1, xp: 150 },
            onFail: { text: 'Um disparo de canhão raspa na amurada lançando estilhaços (-5 PV), mas vocês conseguem se afastar.', hpDelta: -5, xp: 80 }
          },
          {
            id: 'saquear_pirata',
            title: 'Saltar no galeão pirata e saquear o cofre',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 12,
            desc: 'Aproveita a confusão da neblina para invadir a cabine do capitão adversário.',
            onSuccess: { text: 'Como uma sombra, você invade a cabine inimiga e retorna com equipamento valioso, +45 PO e +1 Poção antes que cortem as amarras!', grantLoot: true, gold: 45, potions: 1, xp: 195, deed: 'Saqueou um navio pirata em alto-mar' },
            onFail: { text: 'Um vigia o acerta de raspão enquanto você salta de volta ao seu convés (-6 PV)!', hpDelta: -6, xp: 90 }
          }
        ]
      },
      {
        id: 'tempestade_conves',
        title: 'Tempestade Súbita no Convés',
        tag: 'Alto-Mar',
        text: 'Uma onda colossal varre a amurada enquanto uma corda da vela principal se solta chicoteando pelo convés!',
        choices: [
          {
            id: 'firmar_leme',
            title: 'Agarrar as cordas e firmar a vela',
            type: 'skill',
            skill: 'atletismo',
            dcOffset: 11,
            desc: 'Usa força bruta contra o vento para salvar a tripulação e o carregamento.',
            onSuccess: { text: 'Você amarra o cabo principal com firmeza! O capitão recompensa sua coragem com +30 PO e +2 Rações secas.', gold: 30, rations: 2, xp: 160, deed: 'Salvou o convés durante a tempestade' },
            onFail: { text: 'Uma onda o joga contra o mastro (-5 PV), mas o navio consegue se estabilizar.', hpDelta: -5, xp: 85 }
          },
          {
            id: 'esquivar_onda',
            title: 'Saltar para o passadiço superior',
            type: 'save',
            save: 'ref',
            dcOffset: 11,
            desc: 'Teste de Reflexos para evitar a onda e os barris soltos.',
            onSuccess: { text: 'Com agilidade, você sobe no castelo de proa sem um arranhão e ainda resgata uma caixa de suprimentos (+1 Poção).', potions: 1, xp: 145 },
            onFail: { text: 'Um barril rolante acerta sua perna (-4 PV) antes que a tempestade acalme.', hpDelta: -4, xp: 80 }
          }
        ]
      },
      {
        id: 'navio_fantasma',
        title: 'Naufrágio à Deriva na Neblina',
        tag: 'Mistério Naval',
        text: 'Um casco silencioso coberto de algas surge ao lado da sua embarcação. Lanternas verdes balançam sem tripulantes visíveis, e um baú brilha na proa.',
        choices: [
          {
            id: 'abordar_bau',
            title: 'Saltar ao convés abandonado pelo baú',
            type: 'skill',
            skill: 'perceber',
            dcOffset: 11,
            desc: 'Avalia as tábuas podres para alcançar o tesouro em segurança.',
            onSuccess: { text: 'Você atravessa as vigas firmes e traz equipamento valioso, +1 Tocha e +25 PO antes que o casco afunde!', grantLoot: true, torches: 1, gold: 25, xp: 170 },
            onFail: { text: 'Uma tábua cede sob seu pé (-4 PV), obrigando você a saltar de volta de mãos vazias.', hpDelta: -4, xp: 80 }
          },
          {
            id: 'saudar_espirito_mar',
            title: 'Fazer uma prece pelos marinheiros perdidos',
            type: 'safe',
            desc: 'Respeita o silêncio do mar e ganha bênção dos ventos.',
            onSuccess: { text: 'As lanternas verdes piscam em gratidão e uma brisa favorável enche suas velas (+150 XP e bênção).', flag: 'blessed', xp: 150 }
          }
        ]
      }
    ],
    cemiterio: [
      {
        id: 'procissao_espectral',
        signatureEncounter: true,
        title: 'Procissão Espectral das Lanternas Azuis!',
        tag: 'Encontro Aleatório • Cemitério',
        text: 'Uma fila silenciosa de figuras translúcidas com lanternas azuladas cruza a alameda sob o luar! À frente, o Espectro do Cortejo ergue o cajado quando percebe sua respiração entre as lápides.',
        choices: [
          {
            id: 'enfrentar_cortejo',
            title: 'Enfrentar o Espectro do Cortejo!',
            type: 'combat_trigger',
            forcedMonsterId: 'espectro_cortejo',
            combatIntro: 'As lanternas azuis explodem em chamas frias quando o Espectro do Cortejo desliza em sua direção!',
            desc: 'Encara o guardião da procissão para romper o cerco dos mortos.'
          },
          {
            id: 'recitar_rito_funebre',
            title: 'Recitar o antigo rito fúnebre em respeito',
            type: 'skill',
            skill: 'arcano',
            dcOffset: 11,
            desc: 'Usa conhecimento dos antigos selos para honrar o cortejo e ganhar proteção.',
            onSuccess: { text: 'As figuras inclinam a cabeça em silêncio. Uma luz fria cura +8 PV, concede bênção e revela a fraqueza do Guardião Pálido!', hpDelta: 8, flag: 'known_weakness', xp: 175, deed: 'Honrou a Procissão Espectral das Névoas' },
            onFail: { text: 'Uma palavra errada no rito provoca uma onda gélida (-5 PV) antes que a fila siga adiante.', hpDelta: -5, xp: 85 }
          },
          {
            id: 'seguir_rastro_espectral',
            title: 'Observar o nicho iluminado pelas lanternas',
            type: 'skill',
            skill: 'perceber',
            dcOffset: 11,
            desc: 'Nota um compartimento secreto revelado pela luz azulada do cortejo.',
            onSuccess: { text: 'Após a passagem, você abre o nicho oculto e encontra +1 Poção, +1 Tocha e +32 PO!', potions: 1, torches: 1, gold: 32, xp: 165 },
            onFail: { text: 'A névoa fecha rápido demais e o frio drena suas forças (-4 PV).', hpDelta: -4, xp: 80 }
          },
          {
            id: 'ocultar_lapides',
            title: 'Ocultar-se atrás dos mausoléus e recolher oferendas',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 12,
            desc: 'Permanece imóvel nas sombras e recupera relíquias deixadas para trás.',
            onSuccess: { text: 'A procissão passa a centímetros de você sem notá-lo! Você recolhe equipamento raro e +45 PO!', grantLoot: true, gold: 45, xp: 195 },
            onFail: { text: 'O toque gelado de um espectro atravessa seu manto (-6 PV)!', hpDelta: -6, xp: 90 }
          }
        ]
      },
      {
        id: 'mausoleu_entreaberto',
        title: 'O Mausoléu Entreaberto',
        tag: 'Cemitério',
        text: 'A porta de bronze de um mausoléu antigo está entreaberta, deixando escapar uma brisa gélida e o brilho fraco de oferendas de prata sobre o túmulo.',
        choices: [
          {
            id: 'investigar_mausoleu',
            title: 'Entrar com cautela e examinar as oferendas',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 11,
            desc: 'Move-se em silêncio para não despertar os mortos enquanto recolhe suprimentos.',
            onSuccess: { text: 'Sem fazer ruído, você recupera equipamento intacto, +1 Tocha e +28 PO!', grantLoot: true, torches: 1, gold: 28, xp: 165 },
            onFail: { text: 'Um esqueleto adormecido agarra seu tornozelo antes que você salte para fora (-5 PV)!', hpDelta: -5, xp: 85 }
          },
          {
            id: 'acender_vela_jazigo',
            title: 'Acender uma vela em respeito aos caídos',
            type: 'safe',
            desc: 'Honra os mortos sem perturbar o descanso do mausoléu.',
            onSuccess: { text: 'O vento acalma imediatamente. Uma paz silenciosa fortalece seu espírito (+4 PV e bênção).', hpDelta: 4, flag: 'blessed', xp: 140, deed: 'Respeitou os caídos no Cemitério das Névoas' }
          }
        ]
      },
      {
        id: 'coveiro_silencioso',
        title: 'O Coveiro da Lanterna Azul',
        tag: 'Encontro Noturno',
        text: 'Um velho coveiro apoia-se em sua pá diante de uma encruzilhada de lápides: "Os vivos raramente passam por aqui sem motivo. Quer um mapa das covas ou prefere ajudar a selar um túmulo inquieto?"',
        choices: [
          {
            id: 'ajudar_selar',
            title: 'Ajudar o coveiro a firmar a lápide',
            type: 'skill',
            skill: 'atletismo',
            dcOffset: 10,
            desc: 'Usa força para fechar o túmulo antes que algo saia.',
            onSuccess: { text: 'A pedra pesada encaixa com um estrondo seco! Grato, o coveiro revela a fraqueza do guardião do cemitério e lhe dá +1 Poção.', potions: 1, flag: 'known_weakness', xp: 165 },
            onFail: { text: 'A pedra escorrega machucando sua mão (-3 PV), mas juntos conseguem fechá-la.', hpDelta: -3, xp: 90 }
          },
          {
            id: 'ouvir_coveiro',
            title: 'Conversar sobre as famílias enterradas aqui',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 10,
            desc: 'Ouve histórias antigas que trazem sabedoria e pistas.',
            onSuccess: { text: 'O coveiro conta segredos das linhagens antigas e aponta o melhor caminho (+1 Tocha e +150 XP).', torches: 1, xp: 150 },
            onFail: { text: 'Ele apenas resmunga entre os dentes e volta ao trabalho em silêncio.', xp: 70 }
          }
        ]
      }
    ],
    deserto: [
      {
        id: 'tempestade_saqueadores_dunas',
        signatureEncounter: true,
        title: 'Tempestade de Areia & Saqueadores das Dunas!',
        tag: 'Encontro Aleatório • Deserto',
        text: 'Uma parede dourada de areia engole o sol enquanto cavaleiros mascarados emergem da miragem! O Saqueador das Dunas gira suas cimitarras: "Água e ouro são a lei do sal branco!"',
        choices: [
          {
            id: 'enfrentar_saqueador_dunas',
            title: 'Enfrentar o Saqueador das Dunas na ventania!',
            type: 'combat_trigger',
            forcedMonsterId: 'saqueador_dunas',
            combatIntro: 'A areia chicoteia o ar enquanto o Saqueador das Dunas salta da montaria contra você!',
            desc: 'Duelo direto sob a tempestade para defender seus suprimentos.'
          },
          {
            id: 'abrigo_tempestade',
            title: 'Encontrar abrigo rochoso e guiar um viajante perdido',
            type: 'skill',
            skill: 'sobrevivencia',
            dcOffset: 11,
            desc: 'Lê o vento do deserto para escapar dos saqueadores e achar refúgio.',
            onSuccess: { text: 'Você encontra uma fenda protegida e resgata um mercador perdido que lhe entrega +1 Poção e +2 Rações!', potions: 1, rations: 2, xp: 165, deed: 'Sobreviveu à Grande Tempestade de Sal' },
            onFail: { text: 'A areia cortante fere seu rosto (-5 PV) antes que o vento acalme.', hpDelta: -5, xp: 85 }
          },
          {
            id: 'trocar_mapa_dunas',
            title: 'Negociar passagem e mapa do templo com o líder',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 11,
            desc: 'Propõe uma trégua útil para ambos atravessarem a tempestade.',
            onSuccess: { text: 'Impressionado com sua calma, o líder troca +30 PO e revela o segredo do Altar da Penumbra!', gold: 30, flag: 'known_weakness', xp: 175 },
            onFail: { text: 'Os saqueadores riem da proposta e disparam uma adaga de arremesso ao recuar (-5 PV).', hpDelta: -5, xp: 85 }
          },
          {
            id: 'saquear_tenda_dunas',
            title: 'Escapar pela cortina de areia e saquear a tenda deles',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 12,
            desc: 'Usa a visibilidade zero para invadir o acampamento dos saqueadores.',
            onSuccess: { text: 'Coberto pela tempestade, você encontra equipamento de alto valor, +45 PO e +1 Poção!', grantLoot: true, gold: 45, potions: 1, xp: 195 },
            onFail: { text: 'Um sentinela o acerta de raspão em meio à poeira (-6 PV)!', hpDelta: -6, xp: 90 }
          }
        ]
      },
      {
        id: 'oasis_escondido',
        title: 'Oásis das Palmeiras Brancas',
        tag: 'Deserto de Sal',
        text: 'Entre duas dunas brilhantes surge um pequeno espelho de água fresca cercado por tamareiras. Um viajante solitário descansa à sombra.',
        choices: [
          {
            id: 'reabastecer_oasis',
            title: 'Beber água fresca e colher tâmaras',
            type: 'safe',
            desc: 'Recupera Saciedade, Energia e parte dos PV.',
            onSuccess: { text: 'A água fria e as tâmaras doces renovam completamente suas forças (+35% Saciedade, +30% Descanso, +1 Ração).', hungerDelta: 35, energyDelta: 30, rations: 1, healFullFraction: 0.35, xp: 90 }
          },
          {
            id: 'conversar_nomade',
            title: 'Trocar histórias com o nômade do oásis',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 10,
            desc: 'Pede informações sobre o guardião escondido nas ruínas.',
            onSuccess: { text: 'O nômade desenha na areia a brecha na guarda do guardião final e lhe oferece 1 Tocha!', torches: 1, flag: 'known_weakness', xp: 150 },
            onFail: { text: 'Ele apenas oferece água fresca em silêncio e segue seu rumo pelas dunas.', hungerDelta: 20, xp: 75 }
          }
        ]
      }
    ],
    caverna: [
      {
        id: 'culto_do_eclipse',
        signatureEncounter: true,
        title: 'O Ritual do Culto do Eclipse!',
        tag: 'Encontro Aleatório • Catacumbas',
        text: 'Encapuzados com tochas negras entoam cânticos diante de um obelisco rachado! O Sumo-Cultista ergue um cálice sombrio ao notar sua luz na galeria: "O sacrifício final chegou por vontade própria!"',
        choices: [
          {
            id: 'enfrentar_cultista',
            title: 'Interromper o ritual e enfrentar o Sumo-Cultista!',
            type: 'combat_trigger',
            forcedMonsterId: 'cultista_eclipse',
            combatIntro: 'O círculo rúnico se estilhaça quando você avança contra o Sumo-Cultista do Eclipse!',
            desc: 'Combate direto para desmantelar o ritual das catacumbas.'
          },
          {
            id: 'sabotar_circulo_runico',
            title: 'Sabotar o círculo rúnico para drenar o poder do eclipse',
            type: 'skill',
            skill: 'arcano',
            dcOffset: 12,
            desc: 'Inverte uma runa-chave à distância para enfraquecer o chefe final.',
            onSuccess: { text: 'As tochas negras se apagam num clarão azul! O culto foge em pânico e o poder do Trono Final enfraquece (+185 XP e fraqueza revelada)!', flag: 'known_weakness', torches: 1, xp: 185, deed: 'Sabotou o Ritual do Culto do Eclipse' },
            onFail: { text: 'Uma descarga arcana escapa do obelisco queimando suas mãos (-6 PV)!', hpDelta: -6, xp: 90 }
          },
          {
            id: 'infiltrar_encapuzados',
            title: 'Fingir ser um iniciado e ouvir os segredos do Trono',
            type: 'skill',
            skill: 'diplomacia',
            dcOffset: 11,
            desc: 'Usa blefe e postura solene para se misturar ao ritual sem levantar suspeitas.',
            onSuccess: { text: 'Você descobre a brecha na guarda do Senhor desta Era e ainda recolhe +35 PO em oferendas!', gold: 35, flag: 'known_weakness', xp: 175 },
            onFail: { text: 'Um acólito desconfia do seu manto e golpeia seu flanco antes que você recue (-5 PV)!', hpDelta: -5, xp: 85 }
          },
          {
            id: 'roubar_calice_ritual',
            title: 'Esgueirar-se pelas colunas e roubar o cálice ritual',
            type: 'skill',
            skill: 'furtividade',
            dcOffset: 12,
            desc: 'Move-se no breu total para tomar o tesouro do altar sem ser visto.',
            onSuccess: { text: 'Com precisão absoluta, você recolhe equipamento lendário, +50 PO e +1 Poção antes que notem!', grantLoot: true, gold: 50, potions: 1, xp: 200, deed: 'Saqueou o altar do Culto do Eclipse' },
            onFail: { text: 'Sua sombra cruza a chama negra; um raio sombrio o acerta na saída (-6 PV)!', hpDelta: -6, xp: 90 }
          }
        ]
      }
    ]
  };

  global.StoryData = {
    CAMPAIGN_CHAPTERS,
    ONESHOT_THEMES,
    BIOME_EVENTS,
    STORY_EVENTS,
    TRAPS,
    SHRINES,
    MERCHANTS,
    ORDINARY_LIFE_CHAPTERS,
    ORDINARY_LIFE_EVENTS,
    pickRandom,
    generateRoomIdentity
  };
})(window);
