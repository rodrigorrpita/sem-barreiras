/* =========================================================
   SEM BARREIRAS — comportamento
   1. Tela 1: escolher frases (até 3) e guardar no aparelho
   2. Emoção principal: a que mais aparece nas frases escolhidas
   Tela 2: escolher contextos (até 2) ou uma saída fixa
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
};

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
};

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

    // "Prefiro não dizer agora" avança na hora, sem pedir confirmação
    if (saidaEscolhida && saidaEscolhida.dataset.saida === "prefiro-nao-dizer") {
        avancarDaTela2();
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

    document.getElementById("revelacao-explicacao").textContent = textos.explicacao;
    document.getElementById("revelacao-acolhimento").textContent = textos.acolhimento;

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
function montarGradeEmocoes() {
    Object.keys(NOMES_EMOCOES).forEach((emocao) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "contexto opcao-emocao";
        botao.dataset.emocao = emocao;
        botao.textContent = NOMES_EMOCOES[emocao];
        botao.addEventListener("click", () => irParaSemana(emocao));
        gradeEmocoes.append(botao);
    });
}

function alternarGradeEmocoes() {
    const abrir = gradeEmocoes.hidden;
    gradeEmocoes.hidden = !abrir;
    botaoVerEmocoes.setAttribute("aria-expanded", String(abrir));
}


/* --- Saída para a semana (Tela 4) -------------------------- */

// emocao = null quando a pessoa segue sem nome (semana de acolhimento geral).
function irParaSemana(emocao) {
    const semana = { emocao: emocao };
    salvar(CHAVE_SEMANA, semana);

    // A Tela 4 ainda não existe: por enquanto, mostramos no Console (F12).
    console.log("Avançar para a Tela 4 com:", semana);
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


/* --- início ------------------------------------------------ */

// Recupera as frases salvas, mantendo a ordem em que foram escolhidas.
selecionadas = recuperar(CHAVE)
    .map((texto) => frases.find((frase) => textoDa(frase) === texto))
    .filter(Boolean) // descarta textos que não existem mais na tela
    .slice(0, LIMITE);

frases.forEach((frase) => {
    frase.addEventListener("click", () => alternar(frase));
});

montarGradeEmocoes();
atualizar();
