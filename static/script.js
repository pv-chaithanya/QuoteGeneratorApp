async function generateQuote() {

    const button = document.querySelector(".generate-button");

    const quoteText = document.getElementById("quoteText");

    const quoteAuthor = document.getElementById("quoteAuthor");

    const historyList = document.getElementById("historyList");


    button.disabled = true;

    button.textContent = "✨ Getting Quote...";


    try {

        const response = await fetch("/generate");

        const data = await response.json();


        if (!data.success) {

            throw new Error(data.message);
        }


        quoteText.textContent = `"${data.quote}"`;

        quoteAuthor.textContent = `— ${data.author}`;


        /*
         * Add the new quote to the beginning
         * of the history list.
         */

        const emptyHistory =
            document.getElementById("emptyHistory");


        if (emptyHistory) {

            emptyHistory.remove();
        }


        const historyCards =
            historyList.querySelectorAll(".history-card");


        const newNumber = historyCards.length + 1;


        const newCard =
            document.createElement("div");

        newCard.className = "history-card";


        newCard.innerHTML = `
            <div class="history-number">
                ${newNumber}
            </div>

            <div class="history-content">

                <p>
                    "${data.quote}"
                </p>

                <span>
                    — ${data.author}
                </span>

            </div>
        `;


        historyList.prepend(newCard);


        /*
         * Update saved count.
         */

        const historyCount =
            document.querySelector(".history-count");


        if (historyCount) {

            const currentCount =
                historyList.querySelectorAll(
                    ".history-card"
                ).length;

            historyCount.textContent =
                `${currentCount} saved`;
        }


    } catch (error) {

        console.error(error);

        quoteText.textContent =
            "Unable to fetch a quote.";

        quoteAuthor.textContent =
            "Please try again.";
    }


    button.disabled = false;

    button.textContent =
        "✨ Generate New Quote";
}