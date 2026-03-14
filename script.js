// script.js

// ===== Настройки =====
const HF_TOKEN = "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"; // Твой токен Hugging Face
const MODEL_ID = "superb/hubert-large-superb-er"; // Модель для распознавания эмоций в речи

// ===== Функция запроса к Hugging Face =====
async function queryModel(file) {
    const arrayBuffer = await file.arrayBuffer(); // конвертируем файл в ArrayBuffer
    const response = await fetch(`https://api-inference.huggingface.co/models/${MODEL_ID}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            "Content-Type": "application/octet-stream"
        },
        body: arrayBuffer
    });

    if (!response.ok) {
        throw new Error(`Ошибка API: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    return result;
}

// ===== Работа с DOM =====
document.addEventListener("DOMContentLoaded", () => {
    const analyzeBtn = document.getElementById("analyzeBtn");
    const audioInput = document.getElementById("audioInput");
    const resultBox = document.getElementById("result");

    analyzeBtn.addEventListener("click", async () => {
        if (!audioInput.files.length) {
            alert("Выберите аудиофайл для анализа!");
            return;
        }

        const file = audioInput.files[0];
        resultBox.textContent = "Анализируем... Пожалуйста, подождите.";

        try {
            const result = await queryModel(file);

            // Форматируем красиво результат
            if (result.error) {
                resultBox.textContent = `Ошибка: ${result.error}`;
            } else {
                let text = "Распознанные эмоции:\n\n";
                if (Array.isArray(result) && result.length) {
                    result.forEach((item, index) => {
                        text += `Эмоция ${index + 1}: ${item.label}, вероятность: ${(item.score * 100).toFixed(2)}%\n`;
                    });
                } else {
                    text += JSON.stringify(result, null, 2);
                }
                resultBox.textContent = text;
            }
        } catch (err) {
            resultBox.textContent = "Ошибка при обработке: " + err.message;
        }
    });
});