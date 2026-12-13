const form = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    formMessage.textContent = "Sending...";
    submitButton.disabled = true;

    try {
        const formData = new FormData(form);
        const formValues = Object.fromEntries(formData.entries());

        const response = await fetch(form.action, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(formValues)
        });

        const data = await response.json();

        console.log("Status:", response.status);
        console.log("Response:", data);

        if (String(data.success) !== "true") {
            throw new Error(data.message || "Submission failed.");
        }

        formMessage.textContent = "Your message was sent successfully!";
        form.reset();

    } catch (error) {
        console.error("Form error:", error);
        formMessage.textContent =
            "Sorry, your message could not be sent. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
});
