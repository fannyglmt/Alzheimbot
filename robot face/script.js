let surveyResolve;

let surveyScores = [];
const mouth =
    document.getElementById("mouth");

const statusDiv =
    document.getElementById("status");

const face =
    document.getElementById("face");

let selectedCharacter = "female";

const questions = [

    "Bonjour, comment allez-vous aujourd'hui ?",

    "Pouvez-vous me dire quel jour nous sommes ?",

    "Pouvez-vous citer trois animaux ?",

    "Merci beaucoup pour vos réponses."
];

const randomReplies = [

    "Merci pour votre réponse.",

    "Très intéressant.",

    "Je comprends.",

    "Merci beaucoup.",

    "D'accord.",

    "Je vois."
];

let currentQuestion = 0;

let formality = "vous";

let userAnswers = [];

/* CHOIX PERSONNAGE */

function selectCharacter(choice) {

    document
        .getElementById("selectionScreen")
        .style.display = "none";

    if (choice === "random") {

        selectedCharacter =
            Math.random() > 0.5
            ? "female"
            : "male";

    } else {

        selectedCharacter = choice;
    }

    face.classList.add(selectedCharacter);
}

/* RECONNAISSANCE VOCALE */

const recognition =
    new (
        window.SpeechRecognition ||
        window.webkitSpeechRecognition
    )();

recognition.lang = "fr-FR";

recognition.continuous = false;

recognition.interimResults = false;
recognition.maxAlternatives = 1;

/* MODES VISAGE */

function setListeningMode() {

    face.classList.remove("thinking");

    face.classList.add("listening");
}

function setThinkingMode() {

    face.classList.remove("listening");

    face.classList.add("thinking");
}

function setNeutralMode() {

    face.classList.remove("listening");

    face.classList.remove("thinking");
}

/* ADAPTATION TU / VOUS */

function adapt(text) {

    if (formality === "tu") {

        return text

            .replace(/vous êtes/g, "tu es")

            .replace(/Pouvez-vous/g, "Peux-tu")

            .replace(/vous/g, "tu")

            .replace(/Votre/g, "Ta")

            .replace(/votre/g, "ta")

            .replace(/vos/g, "tes")

            .replace(/allez/g, "vas");
    }

    return text;
}

/* DÉLAI */

function wait(ms) {

    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );
}

function extractNumber(text) {

    text = text.toLowerCase();

    if (
        text.includes("1") ||
        text.includes("un") ||
        text.includes("une")
    ) return 1;

    if (
        text.includes("2") ||
        text.includes("deux")
    ) return 2;

    if (
        text.includes("3") ||
        text.includes("trois")
    ) return 3;

    if (
        text.includes("4") ||
        text.includes("quatre")
    ) return 4;

    if (
        text.includes("5") ||
        text.includes("cinq")
    ) return 5;

    return null;
}
/* VOIX */

function speak(text) {

    return new Promise((resolve) => {

        speechSynthesis.cancel();

        const utterance =
            new SpeechSynthesisUtterance(text);

        const voices =
            speechSynthesis.getVoices();

        /* VOIX FEMME */

        if (selectedCharacter === "female") {

            const femaleVoice =
                voices.find(v =>
                    v.lang.includes("fr") &&
                    (
                        v.name.toLowerCase().includes("female") ||
                        v.name.toLowerCase().includes("marie") ||
                        v.name.toLowerCase().includes("hortense")
                    )
                );

            if (femaleVoice) {

                utterance.voice =
                    femaleVoice;
            }

            utterance.pitch = 1.2;

        }

        /* VOIX HOMME */

        else {

            const maleVoice =
                voices.find(v =>
                    v.lang.includes("fr") &&
                    (
                        v.name.toLowerCase().includes("male") ||
                        v.name.toLowerCase().includes("thomas") ||
                        v.name.toLowerCase().includes("paul")
                    )
                );

            if (maleVoice) {

                utterance.voice =
                    maleVoice;
            }

            utterance.pitch = 0.7;
        }

        utterance.lang = "fr-FR";

        utterance.rate = 0.92;

        utterance.onstart = () => {

            mouth.classList.add("talking");

            statusDiv.innerText =
                "Le robot parle...";
        };

        utterance.onend = () => {

            mouth.classList.remove("talking");

            resolve();
        };

        speechSynthesis.speak(utterance);
    });
}

/* ÉCOUTE */

async function listen() {

    return new Promise((resolve) => {

        statusDiv.innerText =
            "J'écoute...";

        setListeningMode();

        recognition.start();

        recognition.onresult = (event) => {

            const transcript =
                event.results[0][0]
                .transcript;

            statusDiv.innerText =
                "Réponse : " + transcript;

            setNeutralMode();

            recognition.stop();

            resolve(transcript);
        };

        recognition.onerror = () => {

            setNeutralMode();

            recognition.stop();

            resolve("");
        };
    });
}

/* RÉPONSES ALÉATOIRES */

function getRandomReply() {

    return randomReplies[
        Math.floor(
            Math.random() *
            randomReplies.length
        )
    ];
}

/* CHOIX TU / VOUS */

async function askFormality() {

    await speak(
        "Souhaitez-vous que je vous tutoie ou vous vouvoie ?"
    );

    const response =
        await listen();

    if (
        response
            .toLowerCase()
            .includes("tu")
    ) {

        formality = "tu";

    } else {

        formality = "vous";
    }

    await speak(
        "Très bien."
    );
}

/* QUESTIONNAIRE */

async function acceptabilitySurvey() {

    const surveyQuestions = [

        "Le robot était-il agréable à utiliser ?",

        "Le robot était-il facile à comprendre ?",

        "Accepteriez-vous l'utilisation d'un robot dans un contexte médical ?"
    ];

    surveyScores = [];

    for (let q of surveyQuestions) {

        await speak(q);

        document
            .getElementById("surveyButtons")
            .style.display = "block";

        document
            .getElementById("surveyQuestion")
            .innerText = q;

        const score =
            await new Promise(resolve => {

                surveyResolve = resolve;
            });

        await speak(
            "Merci pour votre réponse."
        );

        await wait(700);
    }

    const average =
        surveyScores.reduce(
            (a, b) => a + b,
            0
        ) / surveyScores.length;

    userAnswers.push(
        "Score moyen : " +
        average.toFixed(1)
    );

    statusDiv.innerText =
        "Score moyen : " +
        average.toFixed(1) +
        "/5";

    if (average >= 3.5) {

        await speak(
            "Le prototype semble bien accepté."
        );

        userAnswers.push(
            "Résultat : accepté"
        );

    } else {

        await speak(
            "Le prototype devra être amélioré."
        );

        userAnswers.push(
            "Résultat : non accepté"
        );
    }
}

/* SAUVEGARDE */

function downloadAnswers() {

    const text =
        userAnswers.join("\n");

    const blob =
        new Blob(
            [text],
            { type: "text/plain" }
        );

    const a =
        document.createElement("a");

    a.href =
        URL.createObjectURL(blob);

    a.download =
        "reponses_patient.txt";

    a.click();
}

/* CONVERSATION */

async function startConversation() {

    currentQuestion = 0;

    userAnswers = [];

    await askFormality();

    while (
        currentQuestion <
        questions.length
    ) {

        await speak(
            adapt(
                questions[currentQuestion]
            )
        );
        await wait(700);

        setThinkingMode();

        const response =
            await listen();

        userAnswers.push(response);

        if (response) {

            await speak(
                adapt(
                    getRandomReply()
                )
            );
            await wait(700);
        }

        await wait(
            1000 +
            Math.random() * 1500
        );

        currentQuestion++;
    }

    await acceptabilitySurvey();

    downloadAnswers();

    statusDiv.innerText =
        "Conversation terminée.";
}

/* BOUTON START */

document
    .getElementById("startBtn")
    .addEventListener(
        "click",
        startConversation
    )
    function submitRating(score) {

    surveyScores.push(score);

    userAnswers.push(
        "Note questionnaire : " + score
    );

    document
        .getElementById("surveyButtons")
        .style.display = "none";

    surveyResolve(score);
};