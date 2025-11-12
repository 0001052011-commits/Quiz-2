/*
    quizData: array de objetos que descrevem cada pergunta do quiz.
    Cada objeto tem:
        - question: string com o enunciado
        - choices: array de strings com as opções (ordem A, B, C, ...)
        - correct: índice (0-based) que indica a opção correta dentro de choices
*/
const quizData = [
    {
        question: "Undefined é um tipo de dado em JavaScript. O que ele representa?",
        choices: ["Uma variável que não foi atribuída a nenhum valor","Uma variável que armazena um valor nulo","Uma variável que armazena um valor booleano","Uma variável que armazena um número"],
        correct: 0
    },
    {
        question: "Pra que serve o break?",
        choices: ["Interromper um bloco de comandos","Pular para a próxima iteração de um loop","Definir um ponto de parada para depuração","Interromper um loop ou switch"],
        correct: 3
    },
    {
        question: "o que é um escopo global?",
        choices: ["escopo que está dentro de uma função","escopo que está dentro de um bloco de código","escopo acessível de qualquer parte do código","nenhuma das anteriores"],
        correct: 2
    },
    {
        question: "Array.length retorna o que de string?",
        choices: ["O array da string","O número de elementos no array","O índice do último elemento do array","O número de caracteres na string"],
        correct: 3
    },
    {
        question: "alert é usado para o que?",
        choices: ["Registrar uma mensagem no console ","Solicitar uma entrada do usuário","Exibir uma mensagem ao usuário","Mostra uma notificação no sistema operacional"],
        correct: 2
    },
    {
        question: "JSON.stringify() é usado para o que?",
        choices: ["Converter um objeto JavaScript em uma string JSON","Converter uma string JSON em um objeto JavaScript","Validar a sintaxe de uma string JSON","Nenhuma das anteriores"],
        correct: 0
    },
    {
        question: "Element.style é usado para o que?",
        choices: ["Acessar ou modificar estilo CSS","Acessar ou modificar o conteúdo de um elemento HTML","Adicionar ou remover classes CSS de um elemento HTML","Acessar ou modificar os elementos HTML de um estilo CSS"],
        correct: 3
    },
    {
        question: "CreateElement é usado para o que?",
        choices: ["Criar um novo elemento HTML","Modificar um elemento HTML existente","Remover um elemento HTML","Alterar o estilo de um elemento HTML"],
        correct: 0
    },
    {
        question: "setinterval é uma função que faz o que?",
        choices: ["Executa uma função repetidamente em intervalos de tempo especificados","Executa uma função uma única vez após um atraso especificado","Interrompe a execução de uma função em andamento","executa intervalos de tempo aleatórios"],
        correct: 0
    },
    {
        question: "o que é o await em JavaScript?",
        choices: ["Uma palavra-chave usada para declarar funções assíncronas","Uma palavra-chave usada para pausar a execução de uma função até que uma Promise seja resolvida","Uma função que retorna uma Promise","Uma função que executa código de forma síncrona"],
        correct: 1
    },
   
];

// Estado do quiz
let currentQuestion = 0; // índice da questão atual (0-based)
let score = 0; // pontuação acumulada
let selectedAnswer = undefined; // índice da opção selecionada pelo usuário

// Registro detalhado por questão para mostrar no final
let perQuestionResults = [];

// Configuração do temporizador por questão (em segundos)
const TIMER_SECONDS = 60;
let timer = TIMER_SECONDS; // contador atual em segundos
let timerInterval = null; // handle do setInterval usado pelo timer

// Elementos do DOM usados pelo script
const questionElement = document.getElementById("question"); // onde mostrar o enunciado
const choicesElement = document.getElementById("choices"); // container das opções
const submitButton = document.getElementById("submit"); // botão confirmar
const quizElement = document.getElementById("quiz"); // container principal do quiz
const resultsElement = document.getElementById("results"); // container de resultados finais
const scoreElement = document.getElementById("score"); // elemento onde a pontuação final é exibida
const restartButton = document.getElementById("restart"); // botão recomeçar quiz

/*
  loadQuestion: carrega a questão atual do array quizData e renderiza as opções.
  - Atualiza o contador de questões e a exibição da pontuação.
  - Limpa o feedback anterior.
  - Cria dinamicamente elementos para cada opção usando textContent (seguro contra tags HTML nas strings).
  - Reinicia o temporizador para a questão.
*/
function loadQuestion() {
    const currentQuizData = quizData[currentQuestion];

    // mostrar enunciado
    questionElement.innerHTML = currentQuizData.question;

    // atualizar status (número da questão e pontuação)
    const qNumber = document.getElementById('q-number');
    const scoreDisplay = document.getElementById('score-display');
    const progressFill = document.getElementById('progress-fill');
    if (qNumber) qNumber.textContent = `Questão ${currentQuestion + 1} / ${quizData.length}`;
    if (scoreDisplay) scoreDisplay.textContent = `Pontuação: ${score}`;
    if (progressFill) progressFill.style.width = `${Math.round((currentQuestion / quizData.length) * 100)}%`;

    // reset do feedback visível (esconder mensagem anterior)
    const feedbackEl = document.getElementById('feedback');
    if (feedbackEl) { feedbackEl.classList.add('hide'); feedbackEl.textContent = ''; }

    // limpar opções anteriores do DOM
    choicesElement.innerHTML = "";

    // criar cada opção: prefixo (A, B, C...) + texto da opção
    currentQuizData.choices.forEach((choice, index) => {
        // cria o elemento pai que envolverá prefixo + texto
        const choiceContainer = document.createElement("div");
        choiceContainer.classList.add("choice-container");

        // prefixo (A, B, C...)
        const prefix = document.createElement("div");
        prefix.className = "choice-prefix";
        prefix.textContent = String.fromCharCode(65 + index); // 65 = 'A' em ASCII

        // texto da opção: usar textContent para não interpretar "<" como HTML
        const textDiv = document.createElement("div");
        textDiv.className = "choice-text";
        textDiv.textContent = choice;

        // anexar prefixo e texto ao container da opção
        choiceContainer.appendChild(prefix); // insere o prefixo como filho
        choiceContainer.appendChild(textDiv); // insere o texto como filho

        // adicionar evento de clique: chama selectChoice passando o índice desta opção
        choiceContainer.addEventListener("click", () => selectChoice(index));

        // adicionar a opção completa ao container principal de escolhas
        choicesElement.appendChild(choiceContainer);
    });

    // limpar seleção prévia
    selectedAnswer = undefined;

    // reiniciar temporizador para esta questão
    stopTimer();
    timer = TIMER_SECONDS;
    updateTimerDisplay();
    updateTimerBar();
    startTimer();
}

/*
    selectChoice: marca visualmente a opção selecionada e guarda o índice em selectedAnswer.
    - Proteção para evitar exceção se o índice for inválido.
*/
function selectChoice(index) {
        const choices = document.querySelectorAll(".choice-container");
        // proteção: se o índice não existir, ignora
        if (!choices[index]) return;

        // remove classe selected de todas e aplica à selecionada
        choices.forEach(choice => choice.classList.remove("selected"));
        choices[index].classList.add("selected");
        selectedAnswer = index;
}

/*
  showResults: esconde o quiz e exibe a tela de resultados finais.
  - Mostra a pontuação final
  - Preenche a seção de detalhes (por questão) usando perQuestionResults
*/
function showResults() {
    // esconder area do quiz e mostrar resultados
    quizElement.classList.add("hide");
    resultsElement.classList.remove("hide");
    scoreElement.innerText = `${score} de ${quizData.length}`;

    // preencher estatísticas resumidas
    const statsEl = document.getElementById('stats');
    if (statsEl) {
        // calcular acertos, erros, média de tempo restante e tempo total gasto
        const total = perQuestionResults.length;
        const corrects = perQuestionResults.filter(r => r.correct).length;
        const wrongs = total - corrects;
        const avgTimeLeft = total ? Math.round(perQuestionResults.reduce((s, r) => s + (r.timeLeft ?? 0), 0) / total) : 0;

        statsEl.innerHTML = '';
        const cards = [
            { title: 'Acertos', value: `${corrects}` },
            { title: 'Erros', value: `${wrongs}` },
            { title: 'Tempo médio sobrando (s)', value: `${avgTimeLeft}` }
        ];
        cards.forEach(c => {
            const div = document.createElement('div');
            div.className = 'stat-card';
            div.innerHTML = `<h3>${c.title}</h3><p>${c.value}</p>`;
            statsEl.appendChild(div);
        });
    }

    // preencher detalhes por questão (perQuestionResults foi preenchido ao longo do quiz)
    const details = document.getElementById('details');
    if (details) {
        details.innerHTML = '';
        perQuestionResults.forEach((r, i) => {
            const div = document.createElement('div');
            div.className = 'result-item';

            const qTitle = document.createElement('div');
            qTitle.className = 'q-title';
            qTitle.textContent = `${i+1}. ${r.question}`;

            // sua resposta (se houver) com classe indicando se acertou
            const your = document.createElement('div');
            your.innerHTML = `Sua resposta: <span class="${r.correct? 'right-answer':'wrong-answer'}">${r.chosenText ?? '—'}</span>`;

            // resposta correta
            const correct = document.createElement('div');
            correct.innerHTML = `Resposta certa: <span class="right-answer">${r.correctText}</span>`;

            // tempo restante
            const time = document.createElement('div');
            time.innerHTML = `Tempo restante: <strong>${r.timeLeft ?? 0}s</strong>`;

            div.appendChild(qTitle);
            div.appendChild(your);
            div.appendChild(correct);
            div.appendChild(time);
            details.appendChild(div);
        });
    }
}

/*
  Evento do botão Confirmar Resposta:
  - Se houver uma opção selecionada, para o timer, verifica se está correta,
    aplica destaques visuais, registra o resultado em perQuestionResults e mostra um feedback.
  - Desabilita interações por um breve período e então avança para a próxima pergunta
*/
submitButton.addEventListener("click", () => {
    if (selectedAnswer !== undefined) {
        // parar o temporizador imediatamente
        stopTimer();

        const correctIndex = quizData[currentQuestion].correct;
        const choices = document.querySelectorAll('.choice-container');

        // validar e comparar o índice correto
        let isCorrect = false;
        if (typeof correctIndex === 'number' && correctIndex >= 0 && correctIndex < quizData[currentQuestion].choices.length) {
            if (selectedAnswer === correctIndex) {
                score++; // incrementar pontuação
                isCorrect = true;
            }
        } else {
            // caso os dados estejam incorretos, logamos no console (não quebra o quiz)
            console.warn(`Índice 'correct' inválido na pergunta ${currentQuestion}:`, correctIndex);
        }

        // destacar visualmente a opção correta e (se aplicável) a incorreta escolhida
        choices.forEach((c, idx) => {
            c.classList.remove('selected'); // remover marcação 'selected' visual
            if (idx === correctIndex) c.classList.add('correct'); // marca a opção certa em verde
            if (idx === selectedAnswer && !isCorrect) c.classList.add('incorrect'); // marca em vermelho a escolha errada
        });

        // registrar informações da questão para o relatório final
        perQuestionResults.push({
            question: quizData[currentQuestion].question,
            chosenIndex: selectedAnswer,
            chosenText: quizData[currentQuestion].choices[selectedAnswer],
            correctIndex: correctIndex,
            correctText: quizData[currentQuestion].choices[correctIndex],
            correct: isCorrect,
            timeLeft: timer // tempo restante quando o usuário confirmou
        });

        // mostrar feedback textual breve para o usuário
        const feedbackEl = document.getElementById('feedback');
        if (feedbackEl) {
            feedbackEl.classList.remove('hide');
            feedbackEl.textContent = isCorrect ? 'Correto! ✅' : `Errado. A resposta certa é: ${quizData[currentQuestion].choices[correctIndex]}`;
        }

        // evitar novas interações com as opções enquanto mostramos o feedback
        choicesElement.classList.add('choices-disabled');

        // após um pequeno delay, limpar estados e avançar
        setTimeout(() => {
            choicesElement.classList.remove('choices-disabled');
            // remover destaques aplicados
            const clean = document.querySelectorAll('.choice-container');
            clean.forEach(c => { c.classList.remove('correct','incorrect'); });

            selectedAnswer = undefined;
            currentQuestion++;
            if (currentQuestion < quizData.length) {
                loadQuestion();
            } else {
                showResults();
            }
        }, 1000);

    } else {
        // alerta simples caso o usuário tente confirmar sem escolher nada
        alert("Por favor, selecione uma resposta!");
    }
});

// timer functions
/* Timer helpers */
function updateTimerDisplay() {
    // atualiza o texto do elemento #timer com formato MM:SS
    const timerEl = document.getElementById('timer');
    if (!timerEl) return;
    const min = String(Math.floor(timer / 60)).padStart(2,'0');
    const sec = String(timer % 60).padStart(2,'0');
    timerEl.textContent = `${min}:${sec}`;
}

// nova função para atualizar a barra do timer visual
function updateTimerBar() {
    const fill = document.getElementById('timer-bar-fill');
    if (!fill) return;
    const pct = Math.max(0, Math.min(100, Math.round((timer / TIMER_SECONDS) * 100)));
    fill.style.width = `${pct}%`;
}

function startTimer() {
    // inicia o setInterval que decrementa o timer a cada segundo
    stopTimer();
    timerInterval = setInterval(() => {
        timer--;
        updateTimerDisplay();
        updateTimerBar();
        if (timer <= 0) {
            // tempo esgotado: limpar intervalo e tratar o evento
            stopTimer();
            handleTimeUp();
        }
    }, 1000);
}

function stopTimer() {
    // limpa o intervalo do timer, se existir
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function handleTimeUp() {
    // quando o tempo termina, considera a pergunta como errada
    const correctIndex = quizData[currentQuestion].correct;
    const choices = document.querySelectorAll('.choice-container');

    // destacar a opção correta
    choices.forEach((c, idx) => {
        if (idx === correctIndex) c.classList.add('correct');
    });

    // registrar resultado (sem escolha do usuário)
    perQuestionResults.push({
        question: quizData[currentQuestion].question,
        chosenIndex: undefined,
        chosenText: undefined,
        correctIndex: correctIndex,
        correctText: quizData[currentQuestion].choices[correctIndex],
        correct: false,
        timeLeft: 0
    });

    // mostrar feedback informando que o tempo acabou
    const feedbackEl = document.getElementById('feedback');
    if (feedbackEl) {
        feedbackEl.classList.remove('hide');
        feedbackEl.textContent = `Tempo esgotado. A resposta certa é: ${quizData[currentQuestion].choices[correctIndex]}`;
    }

    // desabilitar interações e avançar após pequeno delay
    choicesElement.classList.add('choices-disabled');
    setTimeout(() => {
        choicesElement.classList.remove('choices-disabled');
        const clean = document.querySelectorAll('.choice-container');
        clean.forEach(c => { c.classList.remove('correct','incorrect'); });
        selectedAnswer = undefined;
        currentQuestion++;
        if (currentQuestion < quizData.length) {
            loadQuestion();
        } else {
            showResults();
        }
    }, 1500);
}

restartButton.addEventListener("click", () => {
    currentQuestion = 0;
    score = 0;
    perQuestionResults = []; // resetar histórico
    quizElement.classList.remove("hide");
    resultsElement.classList.add("hide");
    // resetar barras visuais
    const progressFill = document.getElementById('progress-fill');
    const timerBarFill = document.getElementById('timer-bar-fill');
    if (progressFill) progressFill.style.width = '0%';
    if (timerBarFill) timerBarFill.style.width = '100%';
    loadQuestion();
});

loadQuestion();