

async function sendAction(user, paper, action) {
    const response = await fetch("http://localhost:5000/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, paper, action })
    });

    console.log(action, await response.json());
}

async function test() {
    await sendAction("F1", "P101", "SUBMIT");
    await sendAction("V1", "P101", "VERIFY");
    await sendAction("A1", "P101", "APPROVE");
}

test();



