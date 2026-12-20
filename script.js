/* =========================================================
   SEM BARREIRAS — comportamento
   1. Tela 1: escolher frases (até 3) e guardar no aparelho
   2. Emoção principal: a que mais aparece nas frases escolhidas
   Tela 2: escolher contextos (até 2) ou uma saída fixa
   Tela 3: revelação da emoção · Tela 4: a semana, um passo por dia
   3. Navegação: mostrar uma tela e esconder as outras
   ========================================================= */

const LIMITE = 3;
const CHAVE = "sem-barreiras:frases";

const LIMITE_CONTEXTOS = 2;
const CHAVE_CONTEXTO = "sem-barreiras:contexto";

const CHAVE_NAO_MUITO = "sem-barreiras:nao-muito"; // emoções recusadas, sem dados pessoais
const CHAVE_SEMANA = "sem-barreiras:semana";

// Tela 3: a entrada muda a cada tentativa, sempre como hipótese.
const ENTRADAS = [
    "O que você descreveu pode ser",
    "Talvez esteja mais perto disto:",
];

// nome de cada emoção como aparece para a pessoa
const NOMES_EMOCOES = {
    "inseguranca": "Insegurança",
    "ansiedade": "Ansiedade",
    "comparacao": "Comparação nas redes",
    "excesso-de-tela": "Excesso de tela",
    "vazio": "Vazio",
};

// As 6 opções da Tela 2 para cada emoção, sempre na mesma ordem
// (a tela fica previsível). Textos do documento da Tela 2.
const CONTEXTOS = {
    "inseguranca": [
        "Trabalho ou carreira",
        "Relacionamento",
        "Aparência ou corpo",
        "Comparação com outros",
        "Não sou bom o bastante",
        "Futuro incerto",
    ],
    "ansiedade": [
        "Algo que vai acontecer",
        "Trabalho ou estudos",
        "Dinheiro",
        "Saúde",
        "Relações",
        "Coisa demais ao mesmo tempo",
    ],
    "comparacao": [
        "Vida e conquistas dos outros",
        "Aparência",
        "Sucesso profissional",
        "Relacionamentos alheios",
        "Curtidas e reações",
        "Minha vida parece pouco",
    ],
    "excesso-de-tela": [
        "Redes sociais sem parar",
        "Notícias que pesam",
        "Trabalho no celular",
        "Sono prejudicado",
        "Não consigo largar",
        "Longe das pessoas",
    ],
    "vazio": [
        "Perda ou ausência",
        "Solidão",
        "Rotina sem graça",
        "Mudança de fase",
        "Cansaço de muito tempo",
        "Algo mudou em mim",
    ],
};

// Contextos de perda: quem marca algum deles recebe a variação de perda
// na Tela 3 e a versão lenta da semana na Tela 4.
// ("Perdi o que dava sentido" é de Sem propósito, que ainda não está no app.)
const CONTEXTOS_DE_PERDA = ["Perda ou ausência", "Mudança de fase", "Perdi o que dava sentido"];

// Opções sensíveis (documento da Tela 2): não mudam a Tela 2, mas as telas
// seguintes mostram o apoio profissional com mais destaque, com a mesma delicadeza.
const CONTEXTOS_SENSIVEIS = ["Cansaço de muito tempo", "Perdi o que dava sentido", "Perda ou ausência", "Solidão"];

function marcouAlgum(contextos, lista) {
    return Array.isArray(contextos) &&
        contextos.some((contexto) => lista.includes(contexto));
}

function marcouPerda(contextos) {
    return marcouAlgum(contextos, CONTEXTOS_DE_PERDA);
}

function marcouSensivel(contextos) {
    return marcouAlgum(contextos, CONTEXTOS_SENSIVEIS);
}

// Textos da Tela 3 para cada emoção (documento da Tela 3, primeira versão).
// Explicação + acolhimento + os ganchos dos 3 cartões da semana.
const TEXTOS_REVELACAO = {
    "inseguranca": {
        explicacao: "É a sensação de que você talvez não esteja à altura, mesmo quando as coisas estão andando.",
        acolhimento: "Ela costuma aparecer justamente no que importa pra você. Muita gente que admiramos já se sentiu assim.",
        ganchos: {
            filosofia: "O que um filósofo escrevia para si quando duvidava de si mesmo",
            espiritualidade: "Uma prática curta para lembrar do que já te sustenta",
            ciencia: "Por que a mente compara nossos bastidores com o palco dos outros",
        },
    },
    "ansiedade": {
        explicacao: "É quando a mente corre para o que ainda não aconteceu, e o corpo vai junto.",
        acolhimento: "Ela costuma ser sinal de que algo é importante pra você. Não é fraqueza, e você não é a única pessoa sentindo isso agora.",
        ganchos: {
            filosofia: "A pergunta que os estoicos faziam diante do que não controlavam",
            espiritualidade: "Um minuto de respiração presente em várias tradições",
            ciencia: "Por que o cérebro exagera o que pode dar errado",
        },
    },
    "comparacao": {
        explicacao: "É a sensação de estar ficando para trás ao olhar a vida dos outros pela tela.",
        acolhimento: "O que aparece ali é um recorte escolhido, e é comum medir a vida inteira por ele. Sentir isso diz mais sobre como as redes funcionam do que sobre você.",
        ganchos: {
            filosofia: "O que os antigos já diziam sobre viver pelo olhar dos outros",
            espiritualidade: "Uma prática de gratidão que não depende de plateia",
            ciencia: "Como o feed escolhe o que você vê",
        },
    },
    "excesso-de-tela": {
        explicacao: "É o cansaço de uma mente quase sem pausa, com a atenção puxada o tempo todo.",
        acolhimento: "Não é falta de força de vontade: esses aplicativos são feitos para prender. Perceber isso já é alguma coisa.",
        ganchos: {
            filosofia: "Uma ideia antiga sobre atenção como o bem mais valioso",
            espiritualidade: "O descanso como prática, presente em muitas tradições",
            ciencia: "Por que é tão difícil largar o celular",
        },
    },
    "vazio": {
        explicacao: "É a sensação de que falta alguma coisa, mesmo sem saber dizer o quê.",
        acolhimento: "Às vezes ele aparece depois de fases cheias demais, ou quando algo que dava sentido mudou de lugar. Sentir isso não quer dizer que há algo quebrado em você.",
        ganchos: {
            filosofia: "O que pensadores disseram sobre os períodos em que nada parece ter gosto",
            espiritualidade: "O silêncio como lugar de encontro, e não de falta",
            ciencia: "O que o cansaço prolongado faz com a sensação de prazer",
        },
    },
};

// Tela 3, variação de perda (documento da Tela 3).
const ACOLHIMENTO_PERDA = "Perdas e mudanças grandes pedem tempo. Não existe jeito certo de atravessar isso.";
const CONVITE_PADRAO = "Separamos uma semana para olhar isso com calma";
const CONVITE_LENTO = "Uma semana sem pressa, um passo pequeno por dia.";

/* --- Tela 4: conteúdo das semanas -------------------------- */

// Os três caminhos, na ordem usada nos passos 3 e 5.
const CAMINHOS = {
    "filosofia": "Filosofia",
    "espiritualidade": "Espiritualidade",
    "ciencia": "Ciência",
};
const ORDEM_CAMINHOS = Object.keys(CAMINHOS);


// Versão lenta: ações de presença no lugar de tarefas, uma por reflexão.
const ACOES_PRESENCA = [
    "repare em um momento em que o peso diminuiu um pouco, mesmo que por pouco tempo.",
    "faça uma coisa simples com calma, como tomar um café sem o celular.",
    "diga a alguém de confiança que os dias não têm sido fáceis. Não precisa explicar mais que isso.",
];

// Respostas de cada pergunta: o valor guardado e o texto do botão.
const RESPOSTAS_DIA = [
    { valor: "ajudou", texto: "Ajudou" },
    { valor: "um-pouco", texto: "Um pouco" },
    { valor: "nao-muito", texto: "Não muito" },
];
const RESPOSTAS_FINAIS = [
    { valor: "mais-leve", texto: "Mais leve" },
    { valor: "igual", texto: "Igual" },
    { valor: "mais-pesado", texto: "Mais pesado" },
];

// Semana modelo: insegurança (documento da Tela 4, primeira versão).
// Os nomes e as datas citados precisam ser conferidos antes de publicar.
const SEMANAS = {
    "inseguranca": {
        reflexoes: {
            filosofia: {
                titulo: "Anotações de um imperador",
                paragrafos: [
                    "Marco Aurélio governava o Império Romano e, ainda assim, escrevia lembretes para si mesmo sobre como atravessar o dia. Esses cadernos não eram para ser publicados. Hoje são conhecidos como Meditações.",
                    "Uma ideia volta várias vezes neles: o que os outros pensam não está nas suas mãos, e o que você faz com a tarefa de hoje está. A dúvida não sumia. Ele só escolhia para onde olhar.",
                ],
                acao: "escolha uma tarefa pequena e faça só ela, sem se perguntar como vai ser avaliada.",
            },
            espiritualidade: {
                titulo: "O que já te sustenta",
                paragrafos: [
                    "Muitas tradições, religiosas ou não, têm um gesto em comum: parar por um instante e lembrar do que já está presente. Uma pessoa, uma capacidade, algo que deu certo quando parecia que não daria.",
                    "A insegurança costuma olhar para o que falta. Esse gesto não nega a falta. Só lembra que ela não é a história inteira.",
                ],
                acao: "feche os olhos por um minuto e lembre de três coisas que te sustentam. Pode ser uma pessoa, um lugar, algo que você sabe fazer.",
            },
            ciencia: {
                rotulo: "Mente e ciência",
                titulo: "Bastidores e palco",
                paragrafos: [
                    "Em 1954, o psicólogo Leon Festinger descreveu algo que fazemos quase sem perceber: avaliar a nós mesmos pela comparação com os outros. A comparação é desigual. De nós, conhecemos cada dúvida e cada ensaio. Dos outros, vemos só o que foi mostrado.",
                    "Em 1978, as psicólogas Pauline Clance e Suzanne Imes deram nome à sensação de ser uma fraude mesmo com provas do contrário. Elas a observaram em pessoas com conquistas reais.",
                ],
                acao: "quando se pegar se comparando com alguém, complete a frase “Eu só estou vendo o palco de...”.",
            },
        },
        // dias de ponte: passos 2, 4 e 6
        pontes: [
            {
                texto: "Ontem você olhou para isso com calma. Hoje não tem leitura nova, só um reparo.",
                acao: "repare em um momento do dia em que a insegurança aparece. Só note onde e quando, sem tentar mudar.",
            },
            {
                texto: "A insegurança fala alto, mas raramente apresenta provas.",
                acao: "lembre de uma coisa que você fez nos últimos meses e que, antes, achava que não daria conta.",
            },
            {
                texto: "Coragem pequena também conta.",
                acao: "faça uma coisa pequena que você vem adiando por medo de não fazer bem. Feita já serve.",
            },
        ],
        fechamento: "Você passou alguns dias olhando para algo que muita gente evita olhar. A insegurança pode voltar, e costuma voltar. Agora você a reconhece quando ela chega.",
        livros: [
            { titulo: "Meditações", autor: "Marco Aurélio", linha: "Para quando a dúvida vem de dentro, e não dos outros." },
            { titulo: "A coragem de ser imperfeito", autor: "Brené Brown", linha: "Para quando o medo de errar impede de começar." },
            { titulo: "Autocompaixão", autor: "Kristin Neff", linha: "Para quando a voz mais dura é a sua." },
        ],
    },

    // Semana de ansiedade: primeira versão, escrita a partir do molde de insegurança.
    // Conferir nomes, datas e títulos das edições brasileiras antes de publicar.
    "ansiedade": {
        reflexoes: {
            filosofia: {
                titulo: "O que depende de você",
                paragrafos: [
                    "Epicteto nasceu escravizado, por volta do ano 50, e mais tarde ensinou filosofia na Grécia. Um aluno dele anotou suas lições em um livro curto, conhecido como Manual. A primeira frase separa o mundo em duas partes: algumas coisas dependem de nós, outras não.",
                    "A ansiedade costuma misturar as duas listas e carregar tudo ao mesmo tempo. A pergunta estoica não faz a preocupação sumir. Ela pode ajudar a separar o que ainda está ao seu alcance do que só dá para esperar.",
                ],
                acao: "pegue uma preocupação de hoje e divida em duas partes: o que depende de você e o que não depende.",
            },
            espiritualidade: {
                titulo: "Um minuto de fôlego",
                paragrafos: [
                    "Em muitas tradições, a respiração aparece perto do sagrado. Em hebraico, a palavra ruach pode querer dizer sopro e também espírito. No budismo, acompanhar o ar que entra e sai é uma das práticas mais antigas. Monges cristãos do Oriente repetiam uma oração curta no ritmo do fôlego.",
                    "Nenhuma dessas práticas pede para esvaziar a cabeça. Elas oferecem um lugar para onde voltar quando a mente corre para a frente: o ar que está entrando agora.",
                ],
                acao: "durante um minuto, solte o ar um pouco mais devagar do que puxa. Só isso.",
            },
            ciencia: {
                rotulo: "Mente e ciência",
                titulo: "Um alarme sensível demais",
                paragrafos: [
                    "Em 2001, o psicólogo Roy Baumeister e colegas reuniram dezenas de estudos em um artigo de título direto: o ruim é mais forte que o bom. A mente costuma dar mais peso a uma ameaça do que a uma boa notícia. Para quem vivia cercado de perigos, exagerar no susto saía mais barato.",
                    "Em 2020, pesquisadores da Universidade Estadual da Pensilvânia pediram a pessoas que se preocupavam muito que anotassem suas preocupações e, semanas depois, conferissem o que tinha acontecido. Cerca de 9 em cada 10 não se confirmaram.",
                ],
                acao: "anote uma preocupação de hoje e, à noite, veja o que de fato aconteceu com ela.",
            },
        },
        pontes: [
            {
                texto: "Hoje não tem leitura nova. Só um convite para reparar no corpo, que costuma sentir a ansiedade antes da cabeça.",
                acao: "repare onde a ansiedade aparece no seu corpo hoje: peito, estômago, ombros. Só note, sem tentar mudar.",
            },
            {
                texto: "A ansiedade costuma falar no futuro: e se der errado, e se acontecer, e se não der tempo. O corpo só existe no agora.",
                acao: "quando a mente correr para a frente, diga para si cinco coisas que você está vendo neste momento.",
            },
            {
                texto: "Fazer uma coisa de cada vez também é um jeito de descansar.",
                acao: "na próxima pausa, faça só uma coisa por alguns minutos: comer, caminhar ou ouvir uma música, sem o celular por perto.",
            },
        ],
        fechamento: "Você passou alguns dias olhando para algo que costuma empurrar a gente para a frente. A ansiedade pode voltar, e costuma voltar, porque aparece onde algo importa. Agora você conhece alguns caminhos de volta para o presente quando ela chega.",
        livros: [
            { titulo: "Manual (Encheirídion)", autor: "Epicteto", linha: "Para quando a cabeça tenta dar conta do que não está nas suas mãos." },
            { titulo: "Aonde quer que você vá, é você que está lá", autor: "Jon Kabat-Zinn", linha: "Para quando a mente vive um passo à frente do corpo." },
            { titulo: "Cartas a Lucílio", autor: "Sêneca", linha: "Para quando você sofre antes da hora, pelo que ainda nem aconteceu." },
        ],
    },

    // Semana de comparação nas redes: primeira versão. Conferir antes de publicar.
    "comparacao": {
        reflexoes: {
            filosofia: {
                titulo: "Viver longe da plateia",
                paragrafos: [
                    "Por volta de 300 antes de Cristo, Epicuro reuniu amigos em um jardim, em Atenas, para conversar sobre como viver bem. Um dos conselhos atribuídos a ele cabe em duas palavras: viva escondido.",
                    "Não era um convite para sumir do mundo. Era um jeito de lembrar que a fama e a aprovação dos outros costumam pedir muito e devolver pouco, e que uma vida boa pode acontecer longe da vitrine.",
                ],
                acao: "faça hoje uma coisa de que você gosta sem fotografar nem contar para ninguém.",
            },
            espiritualidade: {
                titulo: "Agradecer de porta fechada",
                paragrafos: [
                    "No Evangelho de Mateus, há um conselho sobre a oração: entrar no quarto e fechar a porta, em vez de rezar para ser visto. No judaísmo, existe o costume de dizer pequenas bênçãos ao longo do dia, por coisas simples como acordar ou ter o pão na mesa.",
                    "A comparação costuma olhar para o que os outros mostram. A gratidão sem plateia olha para o que já está aqui, mesmo que ninguém mais veja.",
                ],
                acao: "antes de dormir, lembre de uma coisa boa do dia que você não postou nem contou para ninguém.",
            },
            ciencia: {
                rotulo: "Mente e ciência",
                titulo: "Quem escolhe o que aparece",
                paragrafos: [
                    "Em 2016, o Instagram deixou de mostrar as publicações em ordem de chegada. Desde então, como em quase toda rede, um algoritmo escolhe o que aparece primeiro, tentando prever o que vai prender sua atenção. Costuma ganhar o que é mais bonito, mais raro ou mais impressionante.",
                    "Em 2015, um estudo com usuários do Facebook observou que passar tempo só rolando a tela, sem interagir, estava ligado a uma piora do humor. O feed não é a vida dos outros. É uma seleção feita sobre outra seleção.",
                ],
                acao: "ao abrir uma rede hoje, pergunte para si, diante de uma foto: o que ficou de fora desse recorte?",
            },
        },
        pontes: [
            {
                texto: "Hoje não tem leitura nova. Só um reparo no momento em que a comparação chega.",
                acao: "repare em que hora do dia e em qual aplicativo a comparação costuma aparecer. Só note.",
            },
            {
                texto: "Na tela, você costuma comparar a sua vida inteira com os melhores minutos da vida de alguém.",
                acao: "silencie por uma semana uma conta que quase sempre te deixa pior.",
            },
            {
                texto: "A sua vida também tem coisas que nunca vão parar em uma foto, e elas contam.",
                acao: "mande uma mensagem para alguém de quem você gosta, sem motivo, só para saber como a pessoa está.",
            },
        ],
        fechamento: "Você passou alguns dias olhando para algo que acontece em silêncio, entre uma rolagem e outra. A comparação pode voltar, e costuma voltar, porque as redes são feitas para isso. Agora você a reconhece quando ela chega, e sabe que o recorte não é a vida inteira.",
        livros: [
            { titulo: "Carta sobre a felicidade (a Meneceu)", autor: "Epicuro", linha: "Para quando a vida boa parece estar sempre na tela dos outros." },
            { titulo: "Dez argumentos para você deletar agora suas redes sociais", autor: "Jaron Lanier", linha: "Para quando você quer entender como as redes ganham com o seu tempo." },
        ],
    },

    // Semana de excesso de tela: primeira versão. Conferir antes de publicar.
    "excesso-de-tela": {
        reflexoes: {
            filosofia: {
                titulo: "O que é só seu",
                paragrafos: [
                    "Há quase dois mil anos, Sêneca escreveu a um amigo que tudo o mais pertence aos outros, e só o tempo é nosso. Em outro texto, ele se espantava com quem guardava o dinheiro com cuidado e entregava as horas a qualquer um que pedisse.",
                    "Ele não conheceu o celular, mas descreveu bem a sensação de chegar ao fim do dia sem saber para onde ele foi. Atenção e tempo costumam andar juntos: para onde vai uma, vai o outro.",
                ],
                acao: "antes de abrir um aplicativo hoje, pergunte para si: é isso que eu quero fazer com os próximos minutos?",
            },
            espiritualidade: {
                titulo: "Um palácio no tempo",
                paragrafos: [
                    "No judaísmo, o Shabat separa um dia da semana para parar. O rabino Abraham Heschel o chamou de palácio no tempo: um lugar que não se constrói com pedras, mas com horas protegidas. Muitas tradições têm algo parecido, do domingo cristão aos retiros de silêncio.",
                    "Descansar, nessas tradições, não é um prêmio por ter feito tudo. É uma prática por si mesma, e costuma começar com pouco.",
                ],
                acao: "escolha um momento de hoje, como uma refeição, e passe por ele com o celular em outro cômodo.",
            },
            ciencia: {
                rotulo: "Mente e ciência",
                titulo: "Uma recompensa que nunca se sabe",
                paragrafos: [
                    "Nos anos 1950, o psicólogo B. F. Skinner observou que recompensas imprevisíveis fazem um comportamento se repetir mais do que recompensas certas. Puxar a tela para atualizar funciona parecido: às vezes vem algo interessante, às vezes não, e é a dúvida que faz a mão voltar.",
                    "O designer Aza Raskin, que criou a rolagem infinita por volta de 2006, contou anos depois que se arrependia de ter tornado tão fácil não parar. Largar o celular é difícil porque ele foi desenhado para isso, e não por falta de força de vontade.",
                ],
                acao: "tire da primeira tela do celular o aplicativo que você mais abre sem perceber.",
            },
        },
        pontes: [
            {
                texto: "Hoje não tem leitura nova. Só um reparo em um gesto que costuma acontecer no automático.",
                acao: "repare nas vezes em que você pega o celular sem ter decidido pegar. Não precisa contar, só notar.",
            },
            {
                texto: "O tédio costuma ser a porta de entrada do celular. Às vezes, ele também é a porta de entrada de uma ideia.",
                acao: "na próxima espera, como uma fila ou um ônibus, fique um minuto sem tela, só olhando em volta.",
            },
            {
                texto: "Estar perto das pessoas também é um jeito de descansar da tela.",
                acao: "converse com alguém hoje com o celular guardado, nem que seja por cinco minutos.",
            },
        ],
        fechamento: "Você passou alguns dias olhando para um hábito que quase ninguém escolheu de propósito. A vontade de pegar o celular pode voltar, e costuma voltar, porque ele foi feito para chamar. Agora você percebe quando ela chega, e perceber já abre um espaço de escolha.",
        livros: [
            { titulo: "Sobre a brevidade da vida", autor: "Sêneca", linha: "Para quando o dia acaba e você não sabe para onde ele foi." },
            { titulo: "Minimalismo digital", autor: "Cal Newport", linha: "Para quando você quer usar o celular sem ser usado por ele." },
            { titulo: "O Schabat", autor: "Abraham Joshua Heschel", linha: "Para quando descansar parece perda de tempo." },
        ],
    },

    // Semana de vazio: primeira versão. Costuma cair na versão lenta (contextos de perda),
    // por isso os dois primeiros livros não têm tom de superação. Conferir antes de publicar.
    "vazio": {
        reflexoes: {
            filosofia: {
                titulo: "Uma torre e um caderno",
                paragrafos: [
                    "Em 1571, Michel de Montaigne se recolheu em uma torre de sua casa, no interior da França. Esperava encontrar paz. Encontrou uma mente que, nas palavras dele, parecia um cavalo solto. Começou a anotar o que aparecia, e daí nasceram os Ensaios.",
                    "Montaigne não esperou o vazio passar para começar. Ele o observou com curiosidade, sem pressa de dar um nome final. Os períodos em que nada tem gosto costumam pedir isso: atenção, mais do que solução.",
                ],
                acao: "escreva em uma linha como o dia de hoje está, sem precisar explicar o porquê.",
            },
            espiritualidade: {
                titulo: "Um silêncio que acolhe",
                paragrafos: [
                    "Desde o século 17, os quakers se reúnem em silêncio. Ninguém conduz: as pessoas ficam juntas, sem pressa, e só falam se algo pedir para ser dito. Muito antes, um monge do deserto, Abba Moisés, aconselhava: vá, sente-se na sua cela, e a cela vai te ensinar.",
                    "Nessas tradições, o silêncio não é ausência. É um lugar onde se pode estar, mesmo quando falta alguma coisa. O vazio, às vezes, também pode ser olhado assim.",
                ],
                acao: "fique dois minutos em silêncio, sem tela e sem música, só percebendo o que aparece.",
            },
            ciencia: {
                rotulo: "Mente e ciência",
                titulo: "Quando a bateria não carrega",
                paragrafos: [
                    "Em 1974, o psicólogo Herbert Freudenberger observou voluntários de uma clínica gratuita em Nova York que, depois de meses se doando, pareciam apagados. Chamou isso de burnout, esgotamento. As coisas de que eles gostavam continuavam ali, mas tinham perdido a cor.",
                    "Pesquisas sobre estresse prolongado indicam que ele pode diminuir a resposta do cérebro ao que é agradável: o que antes animava passa a mover menos. Não é falta de caráter. Muitas vezes, é um corpo que ficou tempo demais sem pausa.",
                ],
                acao: "faça uma coisa pequena e agradável hoje sem esperar que ela te anime. Só repare no que sente.",
            },
        },
        pontes: [
            {
                texto: "Hoje não tem leitura nova. Só um convite para reparar nos momentos em que o vazio dá uma trégua.",
                acao: "repare em um momento do dia em que o vazio pesou um pouco menos, mesmo que por pouco tempo.",
            },
            {
                texto: "Às vezes o vazio é o espaço que ficou depois de uma mudança, e que ainda não tem nome.",
                acao: "lembre de uma coisa que já te deu sentido e pense se um pedaço pequeno dela cabe na sua semana.",
            },
            {
                texto: "Ninguém precisa atravessar um período sem gosto sozinho.",
                acao: "mande uma mensagem para alguém de confiança, mesmo que seja só um oi.",
            },
        ],
        fechamento: "Você passou alguns dias olhando para algo difícil de olhar, porque nem sempre tem forma. O vazio pode voltar, e às vezes volta. Agora você sabe que dá para estar com ele com calma, e que pedir companhia também faz parte.",
        livros: [
            { titulo: "Cartas a um jovem poeta", autor: "Rainer Maria Rilke", linha: "Para quando é preciso ter paciência com o que ainda não tem resposta." },
            { titulo: "Ensaios", autor: "Michel de Montaigne", linha: "Para quando você quer companhia para pensar, sem pressa." },
            { titulo: "Em busca de sentido", autor: "Viktor Frankl", linha: "Para quando você procura um porquê, sem pressa de encontrar." },
        ],
    },

    // Semana Recomeços (acolhimento geral): nenhum nome de emoção em lugar algum.
    // Micro-ações de notar, não de mudar. Livros gerais e leves. Conferir antes de publicar.
    "acolhimento": {
        reflexoes: {
            filosofia: {
                titulo: "Colher o dia",
                paragrafos: [
                    "O poeta romano Horácio escreveu, há mais de dois mil anos, a expressão carpe diem. Costuma ser traduzida como aproveite o dia, quase como uma ordem para viver tudo intensamente. Mas o verbo fala de colher, como quem colhe uma fruta: com cuidado, uma de cada vez.",
                    "Lida assim, a frase fica mais leve. Não pede para dar conta da vida inteira, só para estar no dia que está aqui. Às vezes, isso já é bastante.",
                ],
                acao: "repare em uma coisa simples que deu certo hoje, por menor que seja.",
            },
            espiritualidade: {
                titulo: "Lavar a louça",
                paragrafos: [
                    "O monge vietnamita Thich Nhat Hanh escreveu que existem dois jeitos de lavar a louça: para deixá-la limpa ou para lavar a louça. No segundo, a pessoa está inteira no que faz: na água morna, no barulho, no prato na mão.",
                    "Muitas tradições chamam isso de presença. Não é preciso ir a lugar nenhum para praticá-la. Ela costuma caber nas tarefas mais comuns do dia.",
                ],
                acao: "na próxima tarefa simples do dia, como lavar um copo, repare na água, no som e na temperatura.",
            },
            ciencia: {
                rotulo: "Mente e ciência",
                titulo: "Falar consigo como com um amigo",
                paragrafos: [
                    "Em 2003, a psicóloga Kristin Neff começou a estudar o que chamou de autocompaixão: tratar a si mesmo, nos momentos difíceis, com a gentileza que se ofereceria a um amigo. Ela descreve três partes: ser gentil consigo, lembrar que sofrer faz parte da vida de todo mundo e notar o que se sente, sem exagerar nem esconder.",
                    "Pesquisas desde então costumam associar a autocompaixão a menos autocrítica e a mais disposição para tentar de novo. Não é ser mole consigo. É não se tratar como inimigo.",
                ],
                acao: "repare em como você fala consigo quando algo dá errado. Só note o tom, sem tentar mudar.",
            },
        },
        pontes: [
            {
                texto: "Hoje não tem leitura nova. Só um momento para notar como você está, sem precisar dar nome.",
                acao: "repare como seu corpo está agora: onde está mais pesado, onde está mais leve.",
            },
            {
                texto: "Recomeçar não precisa ser grande. Às vezes é só o próximo passo pequeno.",
                acao: "repare em um som, um cheiro ou uma luz bonita que apareça no seu dia.",
            },
            {
                texto: "Ninguém atravessa tudo sozinho, e não precisa.",
                acao: "repare em alguém que te fez bem esta semana, mesmo que de um jeito pequeno.",
            },
        ],
        fechamento: "Você passou alguns dias dando um pouco de atenção a si, sem precisar explicar o que sente. Os dias difíceis podem voltar, e às vezes voltam. A porta continua aberta, e recomeçar pode ser tão pequeno quanto o próximo passo.",
        livros: [
            { titulo: "Paz a cada passo", autor: "Thich Nhat Hanh", linha: "Para quando você quer voltar ao presente aos poucos, em textos curtos." },
            { titulo: "O Pequeno Príncipe", autor: "Antoine de Saint-Exupéry", linha: "Para quando você quer uma leitura curta e gentil sobre o que importa." },
        ],
    },
};

// Semana Recomeços (acolhimento geral): ganchos dos cartões do passo 1.
const GANCHOS_RECOMECOS = {
    filosofia: "Um dia de cada vez",
    espiritualidade: "Presença",
    ciencia: "Gentileza consigo",
};

const RASCUNHO = "(Rascunho: o texto deste passo ainda vai ser escrito.)";
const RASCUNHO_ACAO = "(rascunho: micro-ação a escrever.)";

// Semana ainda não escrita (ex.: uma emoção nova): mesma estrutura, com textos
// marcados como rascunho. Hoje todas as semanas têm texto; isto fica como rede de segurança.
function semanaRascunho(ganchos) {
    const reflexoes = {};
    ORDEM_CAMINHOS.forEach((caminho) => {
        reflexoes[caminho] = { titulo: ganchos[caminho], paragrafos: [RASCUNHO], acao: RASCUNHO_ACAO };
    });

    return {
        reflexoes: reflexoes,
        pontes: [0, 1, 2].map(() => ({ texto: RASCUNHO, acao: RASCUNHO_ACAO })),
        fechamento: RASCUNHO,
        livros: [],
    };
}

function conteudoDaSemana(semana) {
    if (SEMANAS[semana]) {
        return SEMANAS[semana];
    }
    return semana === "acolhimento"
        ? semanaRascunho(GANCHOS_RECOMECOS)
        : semanaRascunho(TEXTOS_REVELACAO[semana].ganchos);
}

function ganchosDaSemana(semana) {
    return semana === "acolhimento" ? GANCHOS_RECOMECOS : TEXTOS_REVELACAO[semana].ganchos;
}

const frases = Array.from(document.querySelectorAll(".frase"));
const botaoContinuar = document.getElementById("botao-continuar");
const botaoVoltar = document.getElementById("botao-voltar");
const etiquetaEmocao = document.getElementById("etiqueta-emocao");
const listaContextos = document.getElementById("lista-contextos");
const saidasFixas = Array.from(document.querySelectorAll(".saida-fixa"));
const botaoContinuarContexto = document.getElementById("botao-continuar-contexto");
const botaoVoltarRevelacao = document.getElementById("botao-voltar-revelacao");
const botaoFazSentido = document.getElementById("botao-faz-sentido");
const botaoNaoMuito = document.getElementById("botao-nao-muito");
const botaoComecarSemana = document.getElementById("botao-comecar-semana");
const botaoVoltarSemNome = document.getElementById("botao-voltar-sem-nome");
const botaoVerEmocoes = document.getElementById("botao-ver-emocoes");
const gradeEmocoes = document.getElementById("grade-emocoes");
const botaoSeguirSemNome = document.getElementById("botao-seguir-sem-nome");
const botaoPrefiroNaoDizer = document.getElementById("botao-prefiro-nao-dizer");
const listaLivros = document.getElementById("lista-livros");
const botaoLivros = document.getElementById("botao-livros");
const botaoApagar = document.getElementById("botao-apagar");
const confirmarApagar = document.getElementById("confirmar-apagar");
const gradeNomear = document.getElementById("grade-nomear");
const resumo = document.getElementById("resumo");
const botaoResumo = document.getElementById("botao-resumo");

// Frases escolhidas, NA ORDEM em que foram tocadas.
// A ordem importa: no empate, vale a frase marcada primeiro.
let selecionadas = [];

// Estado da Tela 2
let emocaoAtual = null;
let contextosEscolhidos = []; // na ordem de escolha: o primeiro é o mais antigo
let saidaEscolhida = null;    // o botão da saída fixa marcada, ou null

// Estado da Tela 3
let emocaoRevelada = null; // a emoção que está na tela agora
let tentativa = 0;         // 0 = primeira emoção, 1 = segunda (no máximo duas)

// Estado da Tela 4 (o que fica guardado no aparelho), ou null sem semana.
// { semana, lenta, apoio, passo, ultimaVisita, respostas, primeiroCartao, convite }
let estado = null;
let passoVisto = 1; // o passo aberto na tela: o de hoje ou um anterior


/* --- guardar e recuperar ----------------------------------- */

// O localStorage pode falhar (modo privado, armazenamento cheio).
// Se falhar, o app segue funcionando — só não lembra das escolhas.
function salvar(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
    } catch (erro) {
        /* sem armazenamento: tudo bem */
    }
}

function recuperar(chave) {
    try {
        const salvo = JSON.parse(localStorage.getItem(chave));
        return Array.isArray(salvo) ? salvo : [];
    } catch (erro) {
        return [];
    }
}

// Igual a recuperar(), mas para objetos. Sem nada válido, devolve null.
function recuperarObjeto(chave) {
    try {
        const salvo = JSON.parse(localStorage.getItem(chave));
        return salvo && typeof salvo === "object" && !Array.isArray(salvo) ? salvo : null;
    } catch (erro) {
        return null;
    }
}

function remover(chave) {
    try {
        localStorage.removeItem(chave);
    } catch (erro) {
        /* sem armazenamento: tudo bem */
    }
}

function textoDa(frase) {
    return frase.textContent.trim();
}


/* --- 1. Tela 1: estado das frases -------------------------- */

// Atualiza tudo que depende das frases escolhidas.
function atualizar() {
    const cheio = selecionadas.length >= LIMITE;

    botaoContinuar.disabled = selecionadas.length === 0;

    frases.forEach((frase) => {
        const marcada = selecionadas.includes(frase);
        frase.setAttribute("aria-pressed", String(marcada));
        // Com 3 escolhidas, as outras ficam em pausa (dá para desmarcar e trocar).
        frase.setAttribute("aria-disabled", String(cheio && !marcada));
    });

    salvar(CHAVE, selecionadas.map(textoDa));
}

function alternar(frase) {
    if (selecionadas.includes(frase)) {
        // já marcada: tira da lista
        selecionadas = selecionadas.filter((outra) => outra !== frase);
    } else if (selecionadas.length < LIMITE) {
        // nova: entra no fim da lista
        selecionadas.push(frase);
    } else {
        return; // limite atingido: ignora com calma, sem alerta
    }

    atualizar();
}


/* --- 2. Emoção principal ----------------------------------- */

// As emoções das frases escolhidas, da mais provável para a menos.
// Mais provável = aparece em mais frases.
// Empate: vence a que apareceu primeiro na ordem de escolha.
function emocoesPorPeso() {
    const contagem = {};
    const ordem = []; // cada emoção uma vez, na ordem em que apareceu
    selecionadas.forEach((frase) => {
        const emocao = frase.dataset.emocao;
        if (!contagem[emocao]) {
            ordem.push(emocao);
        }
        contagem[emocao] = (contagem[emocao] || 0) + 1;
    });

    // o sort mantém a ordem original entre empatadas
    return ordem.sort((a, b) => contagem[b] - contagem[a]);
}

function emocaoPrincipal() {
    return emocoesPorPeso()[0] || null;
}


/* --- Tela 2: contextos e saídas fixas ---------------------- */

// Cria os 6 botões de contexto da emoção, do zero,
// e começa a Tela 2 sem nada marcado.
function montarContextos(emocao) {
    emocaoAtual = emocao;
    contextosEscolhidos = [];
    saidaEscolhida = null;

    listaContextos.replaceChildren(); // limpa as opções da vez anterior

    CONTEXTOS[emocao].forEach((texto) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "contexto";
        botao.textContent = texto;
        botao.addEventListener("click", () => alternarContexto(botao));
        listaContextos.append(botao);
    });

    atualizarContexto();
}

// Atualiza tudo que depende do que está marcado na Tela 2.
function atualizarContexto() {
    listaContextos.querySelectorAll(".contexto").forEach((botao) => {
        botao.setAttribute("aria-pressed", String(contextosEscolhidos.includes(botao)));
    });

    saidasFixas.forEach((botao) => {
        botao.setAttribute("aria-pressed", String(botao === saidaEscolhida));
    });

    // ativo com 1 ou 2 contextos, ou com uma saída fixa marcada
    botaoContinuarContexto.disabled =
        contextosEscolhidos.length === 0 && saidaEscolhida === null;
}

function alternarContexto(botao) {
    saidaEscolhida = null; // marcar um contexto desmarca as saídas fixas

    if (contextosEscolhidos.includes(botao)) {
        contextosEscolhidos = contextosEscolhidos.filter((outro) => outro !== botao);
    } else {
        contextosEscolhidos.push(botao);
        // passou do limite: a escolha mais antiga sai, sem mensagem de erro
        if (contextosEscolhidos.length > LIMITE_CONTEXTOS) {
            contextosEscolhidos.shift();
        }
    }

    atualizarContexto();
}

function alternarSaida(botao) {
    contextosEscolhidos = []; // uma saída fixa desmarca todo o resto
    saidaEscolhida = saidaEscolhida === botao ? null : botao;

    atualizarContexto();

    // "Prefiro não dizer agora" avança na hora, sem pedir confirmação,
    // direto para a semana Recomeços: sem revelação e sem convite para nomear
    if (saidaEscolhida && saidaEscolhida.dataset.saida === "prefiro-nao-dizer") {
        irParaSemana(null, { semConvite: true });
    }
}

// Guarda só o necessário: a emoção, de 0 a 2 contextos e a saída usada.
function avancarDaTela2() {
    const respostas = {
        emocao: emocaoAtual,
        contextos: contextosEscolhidos.map(textoDa),
        saida: saidaEscolhida ? saidaEscolhida.dataset.saida : null,
    };

    salvar(CHAVE_CONTEXTO, respostas);

    tentativa = 0; // vindo da Tela 2, a revelação sempre recomeça
    montarRevelacao(emocaoAtual);
    mostrarTela("tela-revelacao");
}


/* --- Tela 3: revelação ------------------------------------- */

// O espelho: a frase da própria pessoa que mais pesa para a emoção.
// Usamos a primeira que ela marcou dessa emoção.
function fraseEspelho(emocao) {
    return selecionadas.find((frase) => frase.dataset.emocao === emocao);
}

// Preenche a Tela 3 com os textos da emoção.
function montarRevelacao(emocao) {
    const textos = TEXTOS_REVELACAO[emocao];
    const nome = document.getElementById("revelacao-nome");
    const espelho = document.getElementById("revelacao-espelho");
    const frase = fraseEspelho(emocao);

    emocaoRevelada = emocao;

    document.getElementById("revelacao-entrada").textContent = ENTRADAS[tentativa];
    nome.textContent = NOMES_EMOCOES[emocao];
    nome.dataset.emocao = emocao; // o CSS usa isto para a cor do cartão

    // sem frase dessa emoção, o espelho some em vez de inventar uma
    espelho.textContent = frase ? "“" + textoDa(frase) + "”" : "";
    espelho.hidden = !frase;

    // a cada emoção nova, nenhuma resposta vem marcada
    botaoFazSentido.setAttribute("aria-pressed", "false");
    botaoNaoMuito.setAttribute("aria-pressed", "false");

    // variação de perda: mesmo desenho, com três mudanças (documento da Tela 3)
    const contextos = contextosEscolhidos.map(textoDa);
    const perda = marcouPerda(contextos);

    document.getElementById("revelacao-explicacao").textContent = textos.explicacao;
    document.getElementById("revelacao-acolhimento").textContent =
        perda ? textos.acolhimento + " " + ACOLHIMENTO_PERDA : textos.acolhimento;
    // apoio antes do convite: na perda e nas opções sensíveis
    document.getElementById("apoio-revelacao").hidden = !(perda || marcouSensivel(contextos));
    document.getElementById("titulo-semana").textContent = perda ? CONVITE_LENTO : CONVITE_PADRAO;

    document.getElementById("gancho-filosofia").textContent = textos.ganchos.filosofia;
    document.getElementById("gancho-espiritualidade").textContent = textos.ganchos.espiritualidade;
    document.getElementById("gancho-ciencia").textContent = textos.ganchos.ciencia;
}

// "Faz sentido": marca a resposta e leva com calma até o convite da semana.
function fazSentido() {
    botaoFazSentido.setAttribute("aria-pressed", "true");
    botaoNaoMuito.setAttribute("aria-pressed", "false");

    botaoComecarSemana.scrollIntoView({ behavior: "smooth", block: "center" });
    botaoComecarSemana.focus({ preventScroll: true });
}

// "Não muito": no máximo duas tentativas. Discordar não é erro.
function naoMuito() {
    // registro anônimo: só a emoção recusada, para calibrar frases e emoções
    salvar(CHAVE_NAO_MUITO, [...recuperar(CHAVE_NAO_MUITO), emocaoRevelada]);

    const segunda = emocoesPorPeso()[1];

    if (tentativa === 0 && segunda) {
        tentativa = 1;
        montarRevelacao(segunda);
        mostrarTela("tela-revelacao"); // reinicia a entrada lenta do nome
    } else {
        // sem segunda emoção, ou já na segunda: para de adivinhar
        mostrarTela("tela-sem-nome");
    }
}


/* --- Tela "Nem todo sentimento cabe numa palavra" ---------- */

// Uma opção para cada emoção, na cor dela.
// Usada aqui e no convite para nomear da Tela 4.
function montarGradeEmocoes(grade, aoEscolher) {
    Object.keys(NOMES_EMOCOES).forEach((emocao) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "contexto opcao-emocao";
        botao.dataset.emocao = emocao;
        botao.textContent = NOMES_EMOCOES[emocao];
        botao.addEventListener("click", () => aoEscolher(emocao));
        grade.append(botao);
    });
}

function alternarGradeEmocoes() {
    const abrir = gradeEmocoes.hidden;
    gradeEmocoes.hidden = !abrir;
    botaoVerEmocoes.setAttribute("aria-expanded", String(abrir));
}


/* --- Tela 4: sua semana ------------------------------------ */

// Data de hoje no fuso do aparelho, no formato 2026-12-10.
function hoje() {
    const data = new Date();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return data.getFullYear() + "-" + mes + "-" + dia;
}

function guardarSemana() {
    salvar(CHAVE_SEMANA, estado);
}

// Lê a semana guardada. Se não houver, ou vier estranha, é um começo normal.
function carregarSemana() {
    const salvo = recuperarObjeto(CHAVE_SEMANA);
    const semanaValida = salvo &&
        (salvo.semana === "acolhimento" || NOMES_EMOCOES[salvo.semana]) &&
        Number.isInteger(salvo.passo) && salvo.passo >= 1 &&
        Array.isArray(salvo.respostas);

    return semanaValida ? salvo : null;
}

// Começa uma semana nova.
// emocao = null: semana Recomeços (acolhimento geral, sem nome de emoção).
// opcoes.semConvite: quem disse "Prefiro não dizer agora" nunca recebe o convite para nomear.
// opcoes.lenta / opcoes.apoio: mantêm o ritmo e o apoio de uma semana anterior.
function irParaSemana(emocao, opcoes = {}) {
    const contexto = recuperarObjeto(CHAVE_CONTEXTO);
    const contextos = contexto ? contexto.contextos : [];

    // Guardamos só o efeito (lenta, apoio em destaque), nunca o contexto marcado.
    estado = {
        semana: emocao || "acolhimento",
        lenta: opcoes.lenta !== undefined ? opcoes.lenta : marcouPerda(contextos),
        apoio: opcoes.apoio !== undefined ? opcoes.apoio : marcouSensivel(contextos),
        passo: 1,
        ultimaVisita: hoje(),
        respostas: [],
        primeiroCartao: null,
        convite: emocao || opcoes.semConvite ? "nao" : "pode",
    };

    // as frases da Tela 1 e os contextos da Tela 2 nunca ficam guardados com a semana
    remover(CHAVE);
    remover(CHAVE_CONTEXTO);

    guardarSemana();
    abrirSemana();
}

// Avanço por visita, não por calendário: cada novo dia libera um passo.
// Quem ainda não escolheu o primeiro cartão continua no passo 1.
function avancarSeNovoDia() {
    if (estado.ultimaVisita === hoje()) {
        return;
    }
    const abriuOPrimeiro = estado.passo > 1 || estado.primeiroCartao;
    if (abriuOPrimeiro) {
        estado.passo = Math.min(estado.passo + 1, planoDaSemana().length);
    }
    estado.ultimaVisita = hoje();
    guardarSemana();
}

// A ordem das reflexões: primeiro o cartão escolhido, depois os outros.
function ordemDasReflexoes() {
    const primeiro = estado.primeiroCartao;
    return primeiro
        ? [primeiro, ...ORDEM_CAMINHOS.filter((caminho) => caminho !== primeiro)]
        : ORDEM_CAMINHOS;
}

// 7 passos (reflexão, ponte, reflexão, ponte, reflexão, ponte, fechamento)
// ou, na versão lenta, 4 (as três reflexões e o fechamento).
function planoDaSemana() {
    if (estado.lenta) {
        return [
            { tipo: "reflexao", indice: 0 },
            { tipo: "reflexao", indice: 1 },
            { tipo: "reflexao", indice: 2 },
            { tipo: "fechamento" },
        ];
    }
    return [
        { tipo: "reflexao", indice: 0 },
        { tipo: "ponte", indice: 0 },
        { tipo: "reflexao", indice: 1 },
        { tipo: "ponte", indice: 1 },
        { tipo: "reflexao", indice: 2 },
        { tipo: "ponte", indice: 2 },
        { tipo: "fechamento" },
    ];
}

function abrirSemana() {
    passoVisto = estado.passo;
    montarSemana();
    mostrarTela("tela-semana");
}

// Dois "Não muito" seguidos nas respostas do dia.
function doisNaoMuitoSeguidos() {
    const ultimas = estado.respostas.filter(Boolean).slice(-2);
    return ultimas.length === 2 && ultimas.every((resposta) => resposta === "nao-muito");
}

function paragrafo(texto) {
    const p = document.createElement("p");
    p.textContent = texto;
    return p;
}

// Monta a Tela 4 inteira a partir do estado.
function montarSemana() {
    const conteudo = conteudoDaSemana(estado.semana);
    const plano = planoDaSemana();
    const item = plano[passoVisto - 1];
    const ehHoje = passoVisto === estado.passo;
    const ehUltimo = passoVisto === plano.length;
    const escolhendo = passoVisto === 1 && !estado.primeiroCartao;
    const resposta = estado.respostas[passoVisto - 1] || null;
    const respondido = ehHoje && resposta !== null;

    // 1. etiqueta
    const etiqueta = document.getElementById("semana-etiqueta");
    etiqueta.textContent = "Sua semana · " +
        (estado.semana === "acolhimento" ? "Recomeços" : NOMES_EMOCOES[estado.semana]);
    etiqueta.dataset.emocao = estado.semana;

    // 2. progresso (a versão lenta não tem pontinhos nem contagem)
    montarProgresso(plano.length);

    // 3. conteúdo do dia
    const titulo = document.getElementById("dia-titulo");
    const texto = document.getElementById("dia-texto");
    const cartoes = document.getElementById("dia-cartoes");
    const acao = document.getElementById("dia-acao");
    let textoAcao = null;

    titulo.textContent = "";
    texto.replaceChildren();
    cartoes.hidden = !escolhendo;

    if (escolhendo) {
        titulo.textContent = "Por onde você quer começar?";
        montarCartoesEscolha();
    } else if (item.tipo === "reflexao") {
        const caminho = ordemDasReflexoes()[item.indice];
        const reflexao = conteudo.reflexoes[caminho];
        titulo.textContent = (reflexao.rotulo || CAMINHOS[caminho]) + " · " + reflexao.titulo;
        reflexao.paragrafos.forEach((p) => texto.append(paragrafo(p)));
        textoAcao = estado.lenta ? ACOES_PRESENCA[item.indice] : reflexao.acao;
    } else if (item.tipo === "ponte") {
        const ponte = conteudo.pontes[item.indice];
        texto.append(paragrafo(ponte.texto));
        textoAcao = ponte.acao;
    } else {
        texto.append(paragrafo(conteudo.fechamento)); // último passo: sem ação
    }

    titulo.hidden = titulo.textContent === "";

    // 4. micro-ação
    acao.hidden = textoAcao === null;
    if (textoAcao !== null) {
        document.getElementById("dia-acao-rotulo").textContent =
            estado.lenta ? "Se fizer sentido hoje:" : "Para hoje:";
        document.getElementById("dia-acao-texto").textContent = textoAcao;
    }

    // 5. pergunta: só no passo de hoje, depois do conteúdo
    const pergunta = document.getElementById("dia-pergunta");
    pergunta.hidden = !ehHoje || escolhendo;
    document.getElementById("dia-pergunta-texto").textContent = ehUltimo
        ? "Como você se sente em relação a isso agora?"
        : "Isso te ajudou hoje?";
    montarRespostas(ehUltimo ? RESPOSTAS_FINAIS : RESPOSTAS_DIA, resposta);

    // 6. despedida, depois da resposta
    const despedida = document.getElementById("dia-despedida");
    despedida.hidden = !respondido || ehUltimo;
    despedida.textContent = estado.lenta
        ? "Volte quando sentir que é hora. Não tem prazo."
        : "Amanhã tem mais um passo. Volte quando quiser.";

    // apoio: versão lenta e opções sensíveis sempre; nas outras, quando o dia pesa
    document.getElementById("cartao-apoio").hidden = !(
        estado.lenta ||
        estado.apoio ||
        (ehHoje && doisNaoMuitoSeguidos()) ||
        (respondido && resposta === "mais-pesado")
    );

    // convite único para nomear: semana Recomeços, passo 4, depois da resposta
    document.getElementById("convite-nomear").hidden =
        !(respondido && estado.convite === "pode" && passoVisto === 4);

    // fim da semana
    document.getElementById("fim-semana").hidden = !(respondido && ehUltimo);

    document.getElementById("botao-voltar-hoje").hidden = ehHoje;

    montarLivros(conteudo.livros);
}

function montarProgresso(total) {
    const progresso = document.getElementById("semana-progresso");
    progresso.replaceChildren();
    progresso.hidden = estado.lenta;
    if (estado.lenta) {
        return;
    }

    for (let passo = 1; passo <= total; passo++) {
        const item = document.createElement("li");
        let ponto;

        if (passo <= estado.passo) {
            // passos abertos (anteriores e o de hoje) podem ser revistos
            ponto = document.createElement("button");
            ponto.type = "button";
            ponto.className = "ponto " + (passo === estado.passo ? "hoje" : "feito");
            ponto.setAttribute("aria-label",
                passo === estado.passo ? "Passo de hoje" : "Rever um passo anterior");
            ponto.addEventListener("click", () => {
                passoVisto = passo;
                montarSemana();
                document.getElementById("dia-titulo").focus();
            });
            if (passo === passoVisto) {
                ponto.classList.add("visto");
                ponto.setAttribute("aria-current", "step");
            }
        } else {
            ponto = document.createElement("span");
            ponto.className = "ponto";
            ponto.setAttribute("aria-label", "Passo ainda fechado");
            ponto.setAttribute("role", "img");
        }

        item.append(ponto);
        progresso.append(item);
    }
}

// Passo 1: os três cartões fechados da Tela 3, agora para escolher.
function montarCartoesEscolha() {
    const cartoes = document.getElementById("dia-cartoes");
    const ganchos = ganchosDaSemana(estado.semana);
    cartoes.replaceChildren();

    ORDEM_CAMINHOS.forEach((caminho) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "cartao-semana cartao-escolha";

        const nome = document.createElement("span");
        nome.className = "caminho";
        nome.style.display = "block";
        nome.textContent = CAMINHOS[caminho];

        const gancho = document.createElement("span");
        gancho.textContent = ganchos[caminho];

        botao.append(nome, gancho);
        botao.addEventListener("click", () => {
            estado.primeiroCartao = caminho; // também mostra qual caminho atrai mais
            guardarSemana();
            montarSemana();
            document.getElementById("dia-titulo").focus();
        });
        cartoes.append(botao);
    });
}

function montarRespostas(opcoes, marcada) {
    const lugar = document.getElementById("dia-respostas");
    lugar.replaceChildren();

    opcoes.forEach((opcao) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "confirmar";
        botao.dataset.valor = opcao.valor;
        botao.textContent = opcao.texto;
        botao.setAttribute("aria-pressed", String(opcao.valor === marcada));
        botao.addEventListener("click", () => responder(opcao.valor));
        lugar.append(botao);
    });
}

// Um toque, sem texto. Dá para trocar a resposta no mesmo dia.
function responder(valor) {
    estado.respostas[estado.passo - 1] = valor;
    guardarSemana();
    montarSemana();
    // os botões foram recriados: devolve o foco ao que foi tocado
    document.querySelector('#dia-respostas [data-valor="' + valor + '"]').focus();
}

function montarLivros(livros) {
    botaoLivros.hidden = livros.length === 0;
    listaLivros.replaceChildren();

    // versão lenta: no máximo 2 livros
    (estado.lenta ? livros.slice(0, 2) : livros).forEach((livro) => {
        const item = document.createElement("li");
        const titulo = document.createElement("strong");
        titulo.textContent = livro.titulo;
        const autor = document.createElement("span");
        autor.className = "autor";
        autor.textContent = " · " + livro.autor;
        item.append(titulo, autor, paragrafo(livro.linha));
        listaLivros.append(item);
    });
}

function alternarVisivel(botao, alvo) {
    const abrir = alvo.hidden;
    alvo.hidden = !abrir;
    botao.setAttribute("aria-expanded", String(abrir));
}

// Resumo local para quem testa: passos abertos e respostas, sem o nome da emoção.
function montarResumo() {
    const contagem = {};
    estado.respostas.filter(Boolean).forEach((resposta) => {
        contagem[resposta] = (contagem[resposta] || 0) + 1;
    });

    const lista = document.createElement("ul");
    [...RESPOSTAS_DIA, ...RESPOSTAS_FINAIS].forEach((opcao) => {
        if (contagem[opcao.valor]) {
            const item = document.createElement("li");
            item.textContent = opcao.texto + ": " + contagem[opcao.valor];
            lista.append(item);
        }
    });

    resumo.replaceChildren(paragrafo("Você abriu " + estado.passo + " passos."), lista);
}

// Apaga tudo o que o app guardou neste aparelho e recomeça a Tela 1 do zero.
function apagarTudo() {
    selecionadas = [];
    atualizar();
    [CHAVE, CHAVE_CONTEXTO, CHAVE_NAO_MUITO, CHAVE_SEMANA].forEach(remover);
    estado = null;

    // fecha o que ficou aberto na Tela 4
    confirmarApagar.hidden = true;
    botaoApagar.setAttribute("aria-expanded", "false");
    resumo.hidden = true;
    botaoResumo.setAttribute("aria-expanded", "false");
    listaLivros.hidden = true;
    botaoLivros.setAttribute("aria-expanded", "false");
    gradeNomear.hidden = true;
}

// Só para testar no seu computador (arquivo aberto com dois cliques, endereço file://):
// no Console (F12), digite semBarreirasNovoDia() e a página recarrega como se fosse
// o dia seguinte. No site publicado, o atalho não existe.
if (location.protocol === "file:") {
    window.semBarreirasNovoDia = function () {
        if (estado) {
            estado.ultimaVisita = "2000-01-01";
            guardarSemana();
            location.reload();
        }
    };
}


/* --- 3. Navegação entre telas ------------------------------ */

function mostrarTela(id) {
    document.querySelectorAll(".tela").forEach((tela) => {
        tela.hidden = tela.id !== id;
    });

    window.scrollTo(0, 0);

    // Leva o foco ao título da nova tela, para quem usa
    // teclado ou leitor de tela saber que a tela mudou.
    document.querySelector("#" + id + " h1").focus();
}

botaoContinuar.addEventListener("click", () => {
    const emocao = emocaoPrincipal();
    etiquetaEmocao.textContent = NOMES_EMOCOES[emocao];
    etiquetaEmocao.dataset.emocao = emocao; // a cor da etiqueta vem no Passo 5c
    montarContextos(emocao);
    mostrarTela("tela-contexto");
});

// Voltar: as frases continuam marcadas. Trocar não é erro.
botaoVoltar.addEventListener("click", () => {
    mostrarTela("tela-frases");
});

saidasFixas.forEach((botao) => {
    botao.addEventListener("click", () => alternarSaida(botao));
});

botaoContinuarContexto.addEventListener("click", avancarDaTela2);

// Voltar da Tela 3: a Tela 2 continua como a pessoa deixou.
botaoVoltarRevelacao.addEventListener("click", () => {
    mostrarTela("tela-contexto");
});

botaoFazSentido.addEventListener("click", fazSentido);
botaoNaoMuito.addEventListener("click", naoMuito);
botaoComecarSemana.addEventListener("click", () => irParaSemana(emocaoRevelada));

// Voltar daqui: reabre a última emoção mostrada, como estava.
botaoVoltarSemNome.addEventListener("click", () => {
    mostrarTela("tela-revelacao");
});

botaoVerEmocoes.addEventListener("click", alternarGradeEmocoes);
botaoSeguirSemNome.addEventListener("click", () => irParaSemana(null));

// "Prefiro não dizer agora" da Tela 1: semana Recomeços, sem convite para nomear.
botaoPrefiroNaoDizer.addEventListener("click", () => irParaSemana(null, { semConvite: true }));

// Tela 4
document.getElementById("botao-voltar-hoje").addEventListener("click", () => {
    passoVisto = estado.passo;
    montarSemana();
    document.getElementById("dia-titulo").focus();
});

botaoLivros.addEventListener("click", () => alternarVisivel(botaoLivros, listaLivros));
botaoApagar.addEventListener("click", () => alternarVisivel(botaoApagar, confirmarApagar));

document.getElementById("botao-apagar-nao").addEventListener("click", () => {
    alternarVisivel(botaoApagar, confirmarApagar);
    botaoApagar.focus();
});

document.getElementById("botao-apagar-sim").addEventListener("click", () => {
    apagarTudo();
    mostrarTela("tela-frases"); // um começo normal, sem mensagem
});

// Cartões de apoio (Tela 3 e Tela 4) → Como encontrar um psicólogo.
// O Voltar devolve à mesma tela, com o foco no botão que foi tocado.
let botaoOrigemPsicologo = null;

document.querySelectorAll(".abrir-psicologo").forEach((botao) => {
    botao.addEventListener("click", () => {
        botaoOrigemPsicologo = botao;
        mostrarTela("tela-psicologo");
    });
});

document.getElementById("botao-voltar-psicologo").addEventListener("click", () => {
    mostrarTela(botaoOrigemPsicologo.closest(".tela").id);
    botaoOrigemPsicologo.focus();
});

document.getElementById("botao-quero-nomear").addEventListener("click", () => {
    gradeNomear.hidden = false;
    gradeNomear.querySelector("button").focus();
});

document.getElementById("botao-agora-nao").addEventListener("click", () => {
    estado.convite = "recusado"; // o convite não volta
    guardarSemana();
    montarSemana();
    document.getElementById("dia-despedida").focus();
});

// Começar outra semana: volta para a Tela 1, sem nada marcado.
document.getElementById("botao-outra-semana").addEventListener("click", () => {
    apagarTudo();
    mostrarTela("tela-frases");
});

// Encerrar por aqui: apaga a semana e agradece.
document.getElementById("botao-encerrar").addEventListener("click", () => {
    apagarTudo();
    mostrarFim("Obrigado por ter vindo. A porta fica aberta.");
});

botaoResumo.addEventListener("click", () => {
    montarResumo();
    alternarVisivel(botaoResumo, resumo);
});

document.getElementById("botao-recomecar").addEventListener("click", () => {
    mostrarTela("tela-frases");
});

// Tela de mensagem final (Encerrar por aqui, Por hoje é só isso).
function mostrarFim(mensagem) {
    document.getElementById("fim-mensagem").textContent = mensagem;
    mostrarTela("tela-fim");
}


/* --- Tela de cuidado --------------------------------------- */

// O toque na porta de cuidado não fica registrado em lugar nenhum.
// Só lembramos, durante a visita, de qual tela a pessoa veio (para o Voltar).
let origemCuidado = "tela-frases";

["botao-cuidado", "botao-cuidado-contexto"].forEach((id) => {
    document.getElementById(id).addEventListener("click", (evento) => {
        origemCuidado = evento.currentTarget.closest(".tela").id;
        mostrarTela("tela-cuidado");
    });
});

document.getElementById("botao-voltar-cuidado").addEventListener("click", () => {
    mostrarTela(origemCuidado);
});

// Ler algo com calma: semana Recomeços na versão lenta, sem nome de emoção.
document.getElementById("botao-ler-com-calma").addEventListener("click", () => {
    irParaSemana(null, { semConvite: true, lenta: true });
});

document.getElementById("botao-por-hoje").addEventListener("click", () => {
    mostrarFim("Tudo bem. A porta fica aberta.");
});


/* --- início ------------------------------------------------ */

// Recupera as frases salvas, mantendo a ordem em que foram escolhidas.
selecionadas = recuperar(CHAVE)
    .map((texto) => frases.find((frase) => textoDa(frase) === texto))
    .filter(Boolean) // descarta textos que não existem mais na tela
    .slice(0, LIMITE);

frases.forEach((frase) => {
    frase.addEventListener("click", () => alternar(frase));
});

montarGradeEmocoes(gradeEmocoes, (emocao) => irParaSemana(emocao));

// Como encontrar um psicólogo: copia os caminhos e a linha de urgência da Tela de cuidado.
document.getElementById("caminhos-psicologo").append(
    document.querySelector("#tela-cuidado .caminhos-cuidado").cloneNode(true),
    document.querySelector("#tela-cuidado .urgencia").cloneNode(true),
);

// Convite para nomear: a semana recomeça com a emoção escolhida, no mesmo ritmo.
montarGradeEmocoes(gradeNomear, (emocao) =>
    irParaSemana(emocao, { lenta: estado.lenta, apoio: Boolean(estado.apoio) }));

atualizar();

// Quem já tem uma semana volta direto para ela (Tela 4).
// Sem semana guardada (aba anônima, limpeza, outro aparelho): começa na Tela 1.
estado = carregarSemana();
if (estado) {
    avancarSeNovoDia();
    abrirSemana();
}
