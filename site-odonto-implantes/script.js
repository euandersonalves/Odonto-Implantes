/* =====================================================================
   SCRIPT.JS  -  Site da Odonto Implantes
   =====================================================================

   O QUE É ESTE ARQUIVO?
   Aqui fica tudo o que "se mexe" no site: o dente 3D que gira, o antes e
   depois que se arrasta, os depoimentos que trocam sozinhos, as perguntas
   que abrem, as animações ao rolar a página...

   COMO ESTÁ ORGANIZADO?
   Uma parte para cada seção do site, na mesma ordem da página.
   Cada parte começa com um bloco assim:  // ===== NOME DA PARTE =====

   DICAS RÁPIDAS:
   - "const"  = variável que NÃO muda depois de criada.
   - "let"    = variável que PODE mudar.
   - Todo código que encontra elementos do HTML usa o "id" ou a "class"
     que está escrita lá no index.html. Se você mudar um nome no HTML,
     tem que mudar o mesmo nome aqui (e no estilo.css).
   - Onde aparecer "⚠️ PARTE AVANÇADA" é um recurso mais difícil do
     JavaScript. Você NÃO precisa entender para fazer manutenção:
     é só não mexer nessas linhas.

   ÍNDICE:
     0. Ajudantes (funções pequenas usadas em vários lugares)
     1. Topo (sombra e barra de progresso)
     2. Dente 3D
     3. Antes e depois (miniaturas + janela ampliada)
     4. Números que sobem (+20 e +1.000)
     5. Depoimentos (slide automático)
     6. Responsável técnica (caixa de texto com rolagem)
     7. Mapa
     8. Perguntas frequentes
     9. Rodapé (voltar ao topo)
    10. Animações ao rolar a página
    11. Quando a fonte terminar de carregar
    12. WhatsApp (número e mensagens automáticas)
   ===================================================================== */


// =====================================================================
// 0. AJUDANTES
// =====================================================================

// Descobre se a pessoa pediu "menos movimento" no aparelho.
// Se sim (true), a gente desliga as animações automáticas.
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mantém um número dentro de um limite.
// Exemplo: limitar(150, 0, 100) devolve 100.  limitar(-5, 0, 100) devolve 0.
function limitar(valor, minimo, maximo) {
    if (valor < minimo) {
        return minimo;
    }
    if (valor > maximo) {
        return maximo;
    }
    return valor;
}


// =====================================================================
// 1. TOPO  (sombra ao rolar + barra dourada de progresso)
// =====================================================================

const topo = document.querySelector('.topo');
const barraProgresso = document.querySelector('.barra-progresso-preenchimento');

function atualizarTopo() {
    const rolagem = window.scrollY;   // quantos pixels a página já rolou

    // Depois de rolar um pouquinho, o topo ganha sombra (classe "rolou")
    if (rolagem > 8) {
        topo.classList.add('rolou');
    } else {
        topo.classList.remove('rolou');
    }

    // Barra de progresso: vai de 0 (início da página) até 1 (fim da página)
    const rolagemMaxima = document.documentElement.scrollHeight - window.innerHeight;
    let progresso = 0;
    if (rolagemMaxima > 0) {
        progresso = limitar(rolagem / rolagemMaxima, 0, 1);
    }
    barraProgresso.style.transform = 'scaleX(' + progresso + ')';

    // Chegou no final da página? Então mostra tudo o que ainda estava escondido
    if (rolagemMaxima > 0 && rolagem >= rolagemMaxima - 4) {
        mostrarTudoQueFaltar();
    }
}

window.addEventListener('scroll', atualizarTopo);
window.addEventListener('resize', atualizarTopo);
// (a primeira chamada de atualizarTopo() fica no final deste arquivo)


// =====================================================================
// 2. DENTE 3D  (seção "Implante total")
// =====================================================================
// Funciona assim: quando a pessoa arrasta o dedo (ou o mouse) em cima do
// dente, a gente gira a imagem um pouquinho. Ao soltar, ele volta ao normal.
// No computador, ele também acompanha o mouse sem precisar clicar.

const denteArea = document.getElementById('dente-area');
const denteImagem = denteArea.querySelector('.dente-imagem');

let denteArrastando = false;   // true enquanto o dedo/mouse está apertado
let denteInicioX = 0;          // onde o dedo encostou (posição horizontal)
let denteInicioY = 0;          // onde o dedo encostou (posição vertical)

// Aplica o giro no dente. Quem desenha o giro de verdade é o CSS (veja
// ".dente-imagem" no estilo.css); aqui só mudamos as "variáveis" dele.
function girarDente(giroX, giroY, brilho, sombraX) {
    denteImagem.style.setProperty('--giro-x', giroX + 'deg');
    denteImagem.style.setProperty('--giro-y', giroY + 'deg');
    denteImagem.style.setProperty('--brilho', brilho);
    denteImagem.style.setProperty('--sombra-x', sombraX + 'px');
}

// Volta o dente para a posição normal (reto)
function desvirarDente() {
    girarDente(0, 0, 1, 6);
}

// Quando o dedo/mouse aperta o dente
denteArea.addEventListener('pointerdown', function (evento) {
    denteArrastando = true;
    denteInicioX = evento.clientX;
    denteInicioY = evento.clientY;
    denteArea.classList.add('arrastando');
    denteArea.classList.add('mexeu');     // para de balançar sozinho
    // ⚠️ PARTE AVANÇADA: faz o dente continuar recebendo o movimento
    // mesmo se o dedo sair de cima dele.
    denteArea.setPointerCapture(evento.pointerId);
});

// Quando o dedo/mouse se mexe em cima do dente
denteArea.addEventListener('pointermove', function (evento) {
    if (denteArrastando) {
        // Arrastando: quanto mais longe do ponto inicial, mais gira (com limite)
        const giroY = limitar((evento.clientX - denteInicioX) * 0.25, -16, 16);
        const giroX = limitar(-(evento.clientY - denteInicioY) * 0.2, -9, 9);
        const brilho = (1 + (giroY / 16) * 0.07).toFixed(3);
        const sombraX = (6 - giroY * 0.4).toFixed(1);
        girarDente(giroX, giroY, brilho, sombraX);
    } else if (evento.pointerType === 'mouse') {
        // Mouse passando por cima (sem clicar): o dente "olha" para o mouse
        const caixa = denteArea.getBoundingClientRect();
        const posX = (evento.clientX - caixa.left) / caixa.width - 0.5;    // vai de -0.5 a 0.5
        const posY = (evento.clientY - caixa.top) / caixa.height - 0.5;
        denteArea.classList.add('mexeu');
        girarDente(-posY * 18, posX * 34, (1 + posX * 0.08).toFixed(3), (6 - posX * 14).toFixed(1));
    }
});

// Quando solta o dedo/mouse
function soltarDente() {
    if (!denteArrastando) {
        return;
    }
    denteArrastando = false;
    denteArea.classList.remove('arrastando');
    desvirarDente();
}
denteArea.addEventListener('pointerup', soltarDente);
denteArea.addEventListener('pointercancel', soltarDente);

// Quando o mouse sai de cima do dente, ele volta ao normal
denteArea.addEventListener('pointerleave', function (evento) {
    if (evento.pointerType === 'mouse' && !denteArrastando) {
        desvirarDente();
    }
});


// =====================================================================
// 3. ANTES E DEPOIS
// =====================================================================
// Duas coisas acontecem aqui:
//   a) Cada miniatura tem um traço que pode ser arrastado (sem abrir nada).
//   b) Se a pessoa só tocar/clicar (sem arrastar), abre a janela ampliada
//      com o comparador grande.

const miniaturas = document.querySelectorAll('.resultado-miniatura');

// Elementos da janela ampliada
const ampliacao = document.getElementById('ampliacao');
const botaoFecharAmpliacao = document.getElementById('ampliacao-fechar');
const comparador = document.getElementById('comparador');
const fotoAntesGrande = document.getElementById('foto-antes-grande');
const fotoDepoisGrande = document.getElementById('foto-depois-grande');

let posicaoComparador = 50;          // posição do traço grande (0 a 100)
let arrastandoComparador = false;
let miniaturaAberta = null;          // guarda qual miniatura abriu a janela

// Muda a posição do traço do comparador grande
function definirPosicaoComparador(porcentagem) {
    posicaoComparador = limitar(porcentagem, 0, 100);
    comparador.style.setProperty('--posicao', posicaoComparador + '%');
}

// Abre a janela ampliada com as fotos da miniatura clicada
function abrirAmpliacao(miniatura) {
    miniaturaAberta = miniatura;
    fotoAntesGrande.src = miniatura.dataset.antes;     // data-antes="..." no HTML
    fotoDepoisGrande.src = miniatura.dataset.depois;   // data-depois="..." no HTML

    // Se a pessoa já tinha mexido no traço da miniatura, começa nessa posição
    if (miniatura.dataset.posicao) {
        definirPosicaoComparador(Number(miniatura.dataset.posicao));
    } else {
        definirPosicaoComparador(50);
    }

    ampliacao.classList.add('aberta');
    document.body.style.overflow = 'hidden';   // trava a rolagem da página de trás
    botaoFecharAmpliacao.focus();
}

function fecharAmpliacao() {
    ampliacao.classList.remove('aberta');
    document.body.style.overflow = '';
    if (miniaturaAberta) {
        miniaturaAberta.focus();
    }
}

// Deixa uma miniatura "viva": arrastar mexe o traço, tocar abre a janela
function prepararMiniatura(miniatura) {
    let apertando = false;     // o dedo/mouse está apertado?
    let arrastou = false;      // mexeu o bastante para contar como "arrastar"?
    let inicioX = 0;
    let posicao = 50;

    function mudarPosicao(porcentagem) {
        posicao = limitar(porcentagem, 0, 100);
        miniatura.style.setProperty('--posicao', posicao + '%');
        miniatura.dataset.posicao = posicao;
    }

    function posicaoDoDedo(clientX) {
        const caixa = miniatura.getBoundingClientRect();
        return ((clientX - caixa.left) / caixa.width) * 100;
    }

    miniatura.addEventListener('pointerdown', function (evento) {
        apertando = true;
        arrastou = false;
        inicioX = evento.clientX;
    });

    miniatura.addEventListener('pointermove', function (evento) {
        if (!apertando) {
            return;
        }
        // Só considera "arrastar" depois de mexer mais de 6 pixels
        if (!arrastou && Math.abs(evento.clientX - inicioX) > 6) {
            arrastou = true;
            miniatura.setPointerCapture(evento.pointerId);   // ⚠️ PARTE AVANÇADA
        }
        if (arrastou) {
            mudarPosicao(posicaoDoDedo(evento.clientX));
        }
    });

    miniatura.addEventListener('pointerup', function () {
        apertando = false;
    });

    miniatura.addEventListener('pointercancel', function () {
        apertando = false;
        arrastou = false;
    });

    // Clique: se foi um arrasto, não abre; se foi só um toque, abre a janela
    miniatura.addEventListener('click', function () {
        if (arrastou) {
            arrastou = false;
            return;
        }
        abrirAmpliacao(miniatura);
    });

    // Teclado: setas esquerda/direita mexem o traço
    miniatura.addEventListener('keydown', function (evento) {
        if (evento.key === 'ArrowLeft') {
            mudarPosicao(posicao - 5);
            evento.preventDefault();
        }
        if (evento.key === 'ArrowRight') {
            mudarPosicao(posicao + 5);
            evento.preventDefault();
        }
    });
}

// Prepara cada uma das miniaturas (repete para todas)
for (let i = 0; i < miniaturas.length; i++) {
    prepararMiniatura(miniaturas[i]);
}

// ---- Janela ampliada: fechar ----
botaoFecharAmpliacao.addEventListener('click', fecharAmpliacao);

// Clicar no fundo escuro (fora da foto) também fecha
ampliacao.addEventListener('click', function (evento) {
    if (evento.target === ampliacao) {
        fecharAmpliacao();
    }
});

// Tecla ESC fecha
document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && ampliacao.classList.contains('aberta')) {
        fecharAmpliacao();
    }
});

// ---- Janela ampliada: arrastar o traço grande ----
function posicaoNoComparador(evento) {
    const caixa = comparador.getBoundingClientRect();
    definirPosicaoComparador(((evento.clientX - caixa.left) / caixa.width) * 100);
}

comparador.addEventListener('pointerdown', function (evento) {
    arrastandoComparador = true;
    comparador.setPointerCapture(evento.pointerId);    // ⚠️ PARTE AVANÇADA
    posicaoNoComparador(evento);
});

comparador.addEventListener('pointermove', function (evento) {
    if (arrastandoComparador) {
        posicaoNoComparador(evento);
    }
});

comparador.addEventListener('pointerup', function () {
    arrastandoComparador = false;
});

comparador.addEventListener('pointercancel', function () {
    arrastandoComparador = false;
});

comparador.addEventListener('keydown', function (evento) {
    if (evento.key === 'ArrowLeft') {
        definirPosicaoComparador(posicaoComparador - 5);
        evento.preventDefault();
    }
    if (evento.key === 'ArrowRight') {
        definirPosicaoComparador(posicaoComparador + 5);
        evento.preventDefault();
    }
});


// =====================================================================
// 4. NÚMEROS QUE SOBEM  (+20 anos, +1.000 pacientes)
// =====================================================================
// No HTML cada número tem  data-numero="20"  (o valor final).
// Quando o número aparece na tela, ele conta de 0 até o valor final.

const numeros = document.querySelectorAll('.numero-valor');

function animarNumero(elemento) {
    const valorFinal = Number(elemento.dataset.numero);
    const duracao = 1600;          // 1600 milissegundos = 1,6 segundo
    let inicio = null;

    // Esta função roda várias vezes, uma a cada "quadro" da tela
    function passo(agora) {
        if (inicio === null) {
            inicio = agora;
        }
        const andamento = Math.min(1, (agora - inicio) / duracao);   // de 0 a 1
        // "1 - (1 - x)^3" faz a contagem começar rápida e terminar devagar
        const suavizado = 1 - Math.pow(1 - andamento, 3);
        const valorAtual = Math.round(valorFinal * suavizado);
        elemento.textContent = '+' + valorAtual.toLocaleString('pt-BR');   // 1000 vira "1.000"

        if (andamento < 1) {
            requestAnimationFrame(passo);   // ⚠️ PARTE AVANÇADA: "chame de novo no próximo quadro"
        }
    }

    elemento.textContent = '+0';
    requestAnimationFrame(passo);
}

// ⚠️ PARTE AVANÇADA: o "IntersectionObserver" avisa quando um elemento
// entrou na tela. Usamos para começar a contagem só quando o número aparece.
if ('IntersectionObserver' in window && !reduzirMovimento) {
    const vigiaNumeros = new IntersectionObserver(function (avisos) {
        for (let i = 0; i < avisos.length; i++) {
            if (avisos[i].isIntersecting) {
                animarNumero(avisos[i].target);
                vigiaNumeros.unobserve(avisos[i].target);   // conta só uma vez
            }
        }
    }, { threshold: 0.6 });

    for (let i = 0; i < numeros.length; i++) {
        vigiaNumeros.observe(numeros[i]);
    }
}


// =====================================================================
// 5. DEPOIMENTOS  (um cartão por vez, troca sozinho a cada 5 segundos)
// =====================================================================

const faixaDepoimentos = document.getElementById('depoimentos-faixa');
const slidesDepoimentos = document.querySelectorAll('.depoimento-slide');
const perfisDepoimentos = document.querySelectorAll('.perfil-botao');
const areaDepoimentos = document.querySelector('.depoimentos-area');

const TEMPO_TROCA = 5000;            // 5000 milissegundos = 5 segundos
const totalDepoimentos = slidesDepoimentos.length;

let depoimentoAtual = 0;             // qual depoimento está aparecendo (0 = primeiro)
let temporizador = null;             // guarda o "relógio" da troca automática
let mouseEmCima = false;             // true quando o mouse/foco está no cartão
let depoimentosVisiveis = false;     // true quando a seção está na tela

// A altura da faixa acompanha a altura do cartão que está aparecendo
// (assim um cartão pequeno não fica com um espaço em branco enorme)
function ajustarAlturaDepoimentos() {
    const slide = slidesDepoimentos[depoimentoAtual];
    if (slide) {
        faixaDepoimentos.style.height = slide.offsetHeight + 'px';
    }
}

// Destaca o perfilzinho redondo do depoimento atual
function marcarPerfilAtivo(indice) {
    depoimentoAtual = indice;
    ajustarAlturaDepoimentos();
    for (let i = 0; i < perfisDepoimentos.length; i++) {
        if (i === indice) {
            perfisDepoimentos[i].classList.add('ativo');
        } else {
            perfisDepoimentos[i].classList.remove('ativo');
        }
    }
}

// Vai para um depoimento (0, 1, 2...). Se passar do último, volta para o primeiro.
function irParaDepoimento(indice) {
    if (indice >= totalDepoimentos) {
        indice = 0;
    }
    if (indice < 0) {
        indice = totalDepoimentos - 1;
    }
    // Rola a faixa para o lado até o cartão desejado
    faixaDepoimentos.scrollTo({
        left: indice * faixaDepoimentos.clientWidth,
        behavior: reduzirMovimento ? 'auto' : 'smooth'
    });
    marcarPerfilAtivo(indice);
}

function pararTrocaAutomatica() {
    clearInterval(temporizador);
    temporizador = null;
}

function iniciarTrocaAutomatica() {
    pararTrocaAutomatica();
    // Só troca sozinho se: a pessoa não pediu "menos movimento", o mouse não está
    // em cima e a seção está aparecendo na tela.
    if (reduzirMovimento || mouseEmCima || !depoimentosVisiveis) {
        return;
    }
    temporizador = setInterval(function () {
        irParaDepoimento(depoimentoAtual + 1);
    }, TEMPO_TROCA);
}

// Clicar numa fotinha redonda vai para aquele depoimento
function prepararPerfil(botao, indice) {
    botao.addEventListener('click', function () {
        irParaDepoimento(indice);
        iniciarTrocaAutomatica();   // reinicia a contagem dos 5 segundos
    });
}
for (let i = 0; i < perfisDepoimentos.length; i++) {
    prepararPerfil(perfisDepoimentos[i], i);
}

// Quando a pessoa desliza o dedo na faixa, descobrimos em qual cartão parou
let esperaRolagem = null;
faixaDepoimentos.addEventListener('scroll', function () {
    clearTimeout(esperaRolagem);
    esperaRolagem = setTimeout(function () {
        const indice = Math.round(faixaDepoimentos.scrollLeft / faixaDepoimentos.clientWidth);
        if (indice !== depoimentoAtual) {
            marcarPerfilAtivo(indice);
        }
    }, 60);
});

// Enquanto o dedo está na faixa, pausa a troca automática
faixaDepoimentos.addEventListener('pointerdown', pararTrocaAutomatica);
faixaDepoimentos.addEventListener('pointerup', iniciarTrocaAutomatica);
faixaDepoimentos.addEventListener('pointercancel', iniciarTrocaAutomatica);

// Teclado: setas esquerda/direita
faixaDepoimentos.addEventListener('keydown', function (evento) {
    if (evento.key === 'ArrowLeft') {
        irParaDepoimento(depoimentoAtual - 1);
        iniciarTrocaAutomatica();
        evento.preventDefault();
    }
    if (evento.key === 'ArrowRight') {
        irParaDepoimento(depoimentoAtual + 1);
        iniciarTrocaAutomatica();
        evento.preventDefault();
    }
});

// Mouse em cima do cartão = pausa. Mouse saiu = volta a trocar.
areaDepoimentos.addEventListener('mouseenter', function () {
    mouseEmCima = true;
    pararTrocaAutomatica();
});
areaDepoimentos.addEventListener('mouseleave', function () {
    mouseEmCima = false;
    iniciarTrocaAutomatica();
});
areaDepoimentos.addEventListener('focusin', function () {
    mouseEmCima = true;
    pararTrocaAutomatica();
});
areaDepoimentos.addEventListener('focusout', function () {
    mouseEmCima = false;
    iniciarTrocaAutomatica();
});

// Só troca sozinho quando a seção está aparecendo na tela
// ⚠️ PARTE AVANÇADA (IntersectionObserver, igual ao dos números)
if ('IntersectionObserver' in window) {
    const vigiaDepoimentos = new IntersectionObserver(function (avisos) {
        depoimentosVisiveis = avisos[0].isIntersecting;
        iniciarTrocaAutomatica();
    }, { threshold: 0.4 });
    vigiaDepoimentos.observe(areaDepoimentos);
} else {
    depoimentosVisiveis = true;
    iniciarTrocaAutomatica();
}

// Se a aba do navegador ficar escondida, pausa a troca
document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
        pararTrocaAutomatica();
    } else {
        iniciarTrocaAutomatica();
    }
});

ajustarAlturaDepoimentos();
window.addEventListener('resize', ajustarAlturaDepoimentos);
window.addEventListener('load', ajustarAlturaDepoimentos);


// =====================================================================
// 6. RESPONSÁVEL TÉCNICA  (caixa de texto com a altura da foto)
// =====================================================================
// A caixa do texto sempre tem a MESMA ALTURA da foto. Se o texto for maior,
// ele rola por dentro. A barrinha branca mostra em que parte do texto você está.

const fotoResponsavel = document.getElementById('foto-responsavel');
const areaTextoResponsavel = document.getElementById('area-texto-responsavel');
const textoResponsavel = document.getElementById('texto-responsavel');
const marcadorResponsavel = document.getElementById('marcador-responsavel');

// Posiciona o marcador da barrinha de acordo com a rolagem do texto
function atualizarMarcadorResponsavel() {
    const maximo = textoResponsavel.scrollHeight - textoResponsavel.clientHeight;
    const proporcao = textoResponsavel.clientHeight / textoResponsavel.scrollHeight;
    const altura = Math.max(18, proporcao * 100);          // altura do marcador, em %
    marcadorResponsavel.style.height = altura + '%';

    let posicaoDoMarcador = 0;
    if (maximo > 0) {
        posicaoDoMarcador = (textoResponsavel.scrollTop / maximo) * (100 - altura);
    }
    marcadorResponsavel.style.top = posicaoDoMarcador + '%';
}

// Copia a altura da foto para a caixa do texto
function ajustarCaixaResponsavel() {
    const alturaFoto = fotoResponsavel.getBoundingClientRect().height;
    if (!alturaFoto) {
        return;
    }
    areaTextoResponsavel.style.setProperty('--altura-caixa', Math.round(alturaFoto) + 'px');
    atualizarMarcadorResponsavel();
}

textoResponsavel.addEventListener('scroll', atualizarMarcadorResponsavel);
window.addEventListener('resize', ajustarCaixaResponsavel);
if (fotoResponsavel.complete) {
    ajustarCaixaResponsavel();
} else {
    fotoResponsavel.addEventListener('load', ajustarCaixaResponsavel);
}


// =====================================================================
// 7. MAPA
// =====================================================================
// O mapa começa "travado" (para não atrapalhar a rolagem da página no celular).
// Ao tocar nele, ganha a classe "ativo" e passa a mexer. Tocar fora trava de novo.

const mapa = document.getElementById('mapa');

mapa.addEventListener('pointerdown', function () {
    mapa.classList.add('ativo');
});

document.addEventListener('pointerdown', function (evento) {
    // Se o toque foi fora do mapa, trava de novo
    if (!mapa.contains(evento.target)) {
        mapa.classList.remove('ativo');
    }
});


// =====================================================================
// 8. PERGUNTAS FREQUENTES
// =====================================================================
// - Todas começam fechadas. Clicar em uma abre (e fecha as outras).
// - A foto ao lado tem sempre a mesma altura da lista.
// - Se a resposta for maior que a caixa, ela rola por dentro e aparece uma barrinha.

const listaPerguntas = document.getElementById('lista-perguntas');
const fotoPerguntas = document.querySelector('.perguntas-foto');
const itensPerguntas = document.querySelectorAll('.pergunta-item');

const ESPACO_PARA_RESPOSTA = 110;    // espaço extra (em pixels) reservado para a resposta aparecer

// Calcula a altura da lista: títulos + bordas + espaço da resposta.
// A foto recebe exatamente a mesma altura.
function ajustarAlturaPerguntas() {
    let altura = 2 + (itensPerguntas.length - 1);    // bordas da lista e divisórias
    for (let i = 0; i < itensPerguntas.length; i++) {
        altura = altura + itensPerguntas[i].querySelector('.pergunta-titulo').offsetHeight;
    }
    altura = altura + ESPACO_PARA_RESPOSTA;

    listaPerguntas.style.setProperty('--altura-perguntas', altura + 'px');
    fotoPerguntas.style.setProperty('--altura-perguntas', altura + 'px');

    for (let i = 0; i < itensPerguntas.length; i++) {
        atualizarBarraPergunta(itensPerguntas[i]);
    }
}

// Mostra (ou esconde) a barrinha de rolagem da resposta e ajusta o marcador
function atualizarBarraPergunta(item) {
    const resposta = item.querySelector('.pergunta-resposta');
    const texto = item.querySelector('.pergunta-resposta-texto');
    const marcador = item.querySelector('.pergunta-barra-marcador');

    // Pergunta fechada: sem barra
    if (!item.classList.contains('aberta')) {
        resposta.classList.remove('com-rolagem');
        return;
    }

    // O texto é maior que a caixa? Então precisa de rolagem.
    const precisaRolar = texto.scrollHeight > texto.clientHeight + 1;
    if (precisaRolar) {
        resposta.classList.add('com-rolagem');
    } else {
        resposta.classList.remove('com-rolagem');
        return;
    }

    const maximo = texto.scrollHeight - texto.clientHeight;
    const altura = Math.max(18, (texto.clientHeight / texto.scrollHeight) * 100);
    marcador.style.height = altura + '%';
    marcador.style.top = (texto.scrollTop / maximo) * (100 - altura) + '%';
}

// Prepara uma pergunta: o que acontece quando clicam no título dela
function prepararPergunta(item) {
    const titulo = item.querySelector('.pergunta-titulo');
    const texto = item.querySelector('.pergunta-resposta-texto');

    titulo.addEventListener('click', function () {
        const vaiAbrir = !item.classList.contains('aberta');

        // Primeiro fecha todas
        for (let i = 0; i < itensPerguntas.length; i++) {
            itensPerguntas[i].classList.remove('aberta');
            atualizarBarraPergunta(itensPerguntas[i]);
        }

        // Depois abre só esta (se ela estava fechada)
        if (vaiAbrir) {
            item.classList.add('aberta');
            texto.scrollTop = 0;     // a resposta sempre começa do início
        }

        // "tem-aberta" muda o jeito que a lista se divide (veja o estilo.css)
        if (vaiAbrir) {
            listaPerguntas.classList.add('tem-aberta');
        } else {
            listaPerguntas.classList.remove('tem-aberta');
        }

        // Espera o navegador redesenhar e então ajusta a barrinha
        requestAnimationFrame(function () {
            atualizarBarraPergunta(item);
        });
    });

    // Rolando a resposta, o marcador acompanha
    texto.addEventListener('scroll', function () {
        atualizarBarraPergunta(item);
    });
}

for (let i = 0; i < itensPerguntas.length; i++) {
    prepararPergunta(itensPerguntas[i]);
}

ajustarAlturaPerguntas();
window.addEventListener('resize', ajustarAlturaPerguntas);
window.addEventListener('load', ajustarAlturaPerguntas);


// =====================================================================
// 9. RODAPÉ  (logo e seta levam de volta ao topo)
// =====================================================================

const linksTopo = document.querySelectorAll('a[href="#topo"]');

function prepararLinkTopo(link) {
    link.addEventListener('click', function (evento) {
        evento.preventDefault();    // cancela o comportamento padrão do link
        window.scrollTo({
            top: 0,
            behavior: reduzirMovimento ? 'auto' : 'smooth'
        });
    });
}
for (let i = 0; i < linksTopo.length; i++) {
    prepararLinkTopo(linksTopo[i]);
}


// =====================================================================
// 10. ANIMAÇÕES AO ROLAR A PÁGINA
// =====================================================================
// Os blocos da lista abaixo começam invisíveis e vão surgindo suavemente
// quando entram na tela. Para animar um bloco novo, é só colocar uma linha
// na lista:   ['.classe-do-bloco', 'direção', escalonar]
//
//   direção:   ''         = sobe de baixo
//              'esquerda' = entra vindo da esquerda
//              'direita'  = entra vindo da direita
//              'zoom'     = cresce do centro
//   escalonar: 1 = vários blocos iguais entram um depois do outro
//              0 = todos entram juntos

const blocosAnimados = [
    ['.inicio-texto', 'esquerda', 0],
    ['.inicio-foto', 'direita', 0],

    ['.implante-texto', 'esquerda', 0],
    ['.dente-area', 'direita', 0],

    ['.servicos .titulo-secao', '', 0],
    ['.servico-card', '', 1],

    ['.resultados .titulo-secao', '', 0],
    ['.resultados-dica', '', 0],
    ['.resultado-miniatura', 'zoom', 1],

    ['.diferenciais .titulo-secao', '', 0],
    ['.diferenciais-foto', 'esquerda', 0],
    ['.diferencial-item', 'direita', 1],
    ['.numeros', '', 0],

    ['.depoimentos .titulo-secao', '', 0],
    ['.depoimentos-area', '', 0],

    ['.responsavel-cabecalho', '', 0],
    ['.responsavel-titulo', '', 0],
    ['.responsavel-texto-area', 'direita', 0],

    ['.localizacao-texto', 'esquerda', 0],
    ['.localizacao-titulo', '', 0],
    ['.mapa', 'direita', 0],

    ['.perguntas .titulo-secao', '', 0],
    ['.perguntas-lista', 'esquerda', 0],

    ['.rodape-logo', 'zoom', 0],
    ['.rodape-subir', '', 0],
    ['.rodape-direitos', '', 0]
];

// Os títulos ganham um traço dourado embaixo (veja ".titulo-com-linha" no CSS)
const titulos = document.querySelectorAll('.titulo-secao, .responsavel-titulo, .localizacao-titulo');
for (let i = 0; i < titulos.length; i++) {
    titulos[i].classList.add('titulo-com-linha');
}

// Junta todos os blocos da lista acima numa lista só e prepara cada um
const elementosAnimados = [];
for (let g = 0; g < blocosAnimados.length; g++) {
    const seletor = blocosAnimados[g][0];
    const direcao = blocosAnimados[g][1];
    const escalonar = blocosAnimados[g][2];
    const encontrados = document.querySelectorAll(seletor);

    for (let i = 0; i < encontrados.length; i++) {
        const elemento = encontrados[i];
        if (!reduzirMovimento) {
            elemento.classList.add('aparecer');            // fica invisível
            if (direcao !== '') {
                elemento.setAttribute('data-direcao', direcao);
            }
            if (escalonar === 1) {
                // Cada bloco espera um pouquinho a mais que o anterior (máximo 6)
                elemento.style.setProperty('--atraso', Math.min(i, 6) * 90 + 'ms');
            }
        }
        elementosAnimados.push(elemento);
    }
}

// Faz o bloco aparecer e, depois de um tempo, limpa as classes de animação
function mostrarElemento(elemento) {
    elemento.classList.add('visivel');
    setTimeout(function () {
        elemento.classList.remove('aparecer');
        elemento.style.removeProperty('--atraso');
    }, 1500);
}

// Chegou no fim da página? Mostra tudo que ainda estava escondido
function mostrarTudoQueFaltar() {
    for (let i = 0; i < elementosAnimados.length; i++) {
        const elemento = elementosAnimados[i];
        if (elemento.classList.contains('aparecer') && !elemento.classList.contains('visivel')) {
            mostrarElemento(elemento);
        }
    }
}

// ⚠️ PARTE AVANÇADA: o IntersectionObserver avisa quando cada bloco entra na tela
if ('IntersectionObserver' in window && !reduzirMovimento) {
    const vigiaAnimacoes = new IntersectionObserver(function (avisos) {
        for (let i = 0; i < avisos.length; i++) {
            if (avisos[i].isIntersecting) {
                mostrarElemento(avisos[i].target);
                vigiaAnimacoes.unobserve(avisos[i].target);
            }
        }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    for (let i = 0; i < elementosAnimados.length; i++) {
        vigiaAnimacoes.observe(elementosAnimados[i]);
    }
} else {
    // Sem esse recurso (ou com "menos movimento"): mostra tudo direto
    for (let i = 0; i < elementosAnimados.length; i++) {
        elementosAnimados[i].classList.add('visivel');
        elementosAnimados[i].classList.remove('aparecer');
    }
}

// Quando as miniaturas do antes e depois aparecem, o traço "dá uma espiadinha"
// para os lados, mostrando que pode ser arrastado.
// ⚠️ PARTE AVANÇADA (IntersectionObserver + evento de fim de animação)
if ('IntersectionObserver' in window && !reduzirMovimento) {
    const vigiaEspiadinha = new IntersectionObserver(function (avisos) {
        for (let i = 0; i < avisos.length; i++) {
            if (!avisos[i].isIntersecting) {
                continue;
            }
            const miniatura = avisos[i].target;
            // descobre se é a 1ª, 2ª ou 3ª miniatura para escalonar o início
            let numero = 0;
            for (let j = 0; j < miniaturas.length; j++) {
                if (miniaturas[j] === miniatura) {
                    numero = j;
                }
            }
            iniciarEspiadinha(miniatura, 500 + numero * 250);
            vigiaEspiadinha.unobserve(miniatura);
        }
    }, { threshold: 0.7 });

    for (let i = 0; i < miniaturas.length; i++) {
        vigiaEspiadinha.observe(miniaturas[i]);
    }
}

function iniciarEspiadinha(miniatura, espera) {
    setTimeout(function () {
        miniatura.classList.add('espiando');
        miniatura.addEventListener('animationend', function terminou(evento) {
            if (evento.animationName === 'espiar') {
                miniatura.classList.remove('espiando');
                miniatura.removeEventListener('animationend', terminou);
            }
        });
    }, espera);
}


// =====================================================================
// 11. QUANDO A FONTE TERMINAR DE CARREGAR
// =====================================================================
// A fonte "Outfit" vem da internet e pode chegar depois do resto. Quando
// ela chega, as letras mudam de tamanho e as alturas precisam ser
// calculadas de novo. Avisamos todo mundo com um evento de "resize".
// ⚠️ PARTE AVANÇADA
if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
        window.dispatchEvent(new Event('resize'));
    });
}


// =====================================================================
// 12. WHATSAPP  (número e mensagens automáticas)
// =====================================================================
// Todo botão ou cartão que tem  data-mensagem="..."  no HTML abre o
// WhatsApp já com uma mensagem escrita. A mensagem final fica assim:
//
//     [saudação]! Vim pelo site da Odonto Implantes e [data-mensagem]
//
// Exemplo (de manhã):
//     Bom dia! Vim pelo site da Odonto Implantes e gostaria de agendar uma avaliação gratuita.
//
// A saudação (Bom dia / Boa tarde / Boa noite) muda sozinha de acordo com
// a hora do aparelho de quem está usando o site.

// >>> O NÚMERO DA CLÍNICA: código do país (55) + DDD (47) + número, sem espaços e sem "+"
const NUMERO_WHATSAPP = '5547996236944';

// Início da mensagem, igual para todos os botões
const INICIO_DA_MENSAGEM = 'Vim pelo site da Odonto Implantes e ';

// Descobre se agora é manhã, tarde ou noite
function descobrirSaudacao() {
    const hora = new Date().getHours();     // devolve a hora do relógio, de 0 a 23
    if (hora >= 5 && hora < 12) {
        return 'Bom dia';
    }
    if (hora >= 12 && hora < 18) {
        return 'Boa tarde';
    }
    return 'Boa noite';
}

// Monta o link completo do WhatsApp a partir da frase do botão
function montarLinkWhatsApp(fraseDoBotao) {
    const mensagem = descobrirSaudacao() + '! ' + INICIO_DA_MENSAGEM + fraseDoBotao;
    // encodeURIComponent transforma espaços e acentos em um formato aceito dentro de links
    return 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(mensagem);
}

// Prepara um botão ou cartão que tem data-mensagem
function prepararBotaoWhatsApp(elemento) {
    const frase = elemento.dataset.mensagem;     // lê o data-mensagem do HTML

    // Se for um link (<a>), já deixa o endereço certo
    if (elemento.tagName === 'A') {
        elemento.href = montarLinkWhatsApp(frase);
        elemento.target = '_blank';              // abre em outra aba
        elemento.rel = 'noopener';

        // No momento do clique, monta o link de novo (a hora pode ter mudado
        // desde que a página abriu, e assim a saudação fica sempre correta)
        elemento.addEventListener('click', function () {
            elemento.href = montarLinkWhatsApp(frase);
        });
    } else {
        // Se NÃO for um link (ex.: cartão de serviço), abre o WhatsApp ao clicar
        elemento.addEventListener('click', function () {
            window.open(montarLinkWhatsApp(frase), '_blank', 'noopener');
        });
    }
}

const botoesWhatsApp = document.querySelectorAll('[data-mensagem]');
for (let i = 0; i < botoesWhatsApp.length; i++) {
    prepararBotaoWhatsApp(botoesWhatsApp[i]);
}


// =====================================================================
// FINAL: primeira atualização do topo
// =====================================================================
// Fica por último porque a função usa coisas que são criadas nas partes acima.
atualizarTopo();
