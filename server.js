
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const csv = require("csv-parser");

const app = express();
app.use(cors());
app.use(express.json());

let users = {};
let papers = {};
let creators = {};
let history = [];
let seq = 1;


function readCSV(file) {
    return new Promise((resolve, reject) => {
        const rows = [];
        fs.createReadStream(file)
            .pipe(csv())
            .on("data", row => rows.push(row))
            .on("end", () => resolve(rows))
            .on("error", reject);
    });
}

async function initialize() {
    const rows = await readCSV("users.csv");

    rows.forEach(u => {
        users[u.user] = u.role;
    });
}

function processEvent(event) {
    const { user, paper, action } = event;
    const role = users[user];

    const permissions = {
        faculty: ["CREATE", "SUBMIT"],
        verifier: ["VERIFY", "RETURN"],
        admin: ["APPROVE", "RETURN"]
    };

    if (
        !permissions[role] ||
        !permissions[role].includes(action) ||
        (action === "SUBMIT" && creators[paper] !== user)
    ) {
        return { accepted: false, reason: "not allowed" };
    }

    const status = papers[paper];
    let valid = false;
    let nextStatus = status;

    switch (action) {
        case "CREATE":
            valid = status === undefined;
            nextStatus = "Draft";
            break;

        case "SUBMIT":
            valid = status === "Draft";
            nextStatus = "Submitted";
            break;

        case "VERIFY":
            valid = status === "Submitted";
            nextStatus = "Verified";
            break;

        case "APPROVE":
            valid = status === "Verified";
            nextStatus = "Approved";
            break;

        case "RETURN":
            valid =
                (role === "verifier" && status === "Submitted") ||
                (role === "admin" && status === "Verified");
            nextStatus = "Draft";
            break;
    }

    if (!valid) {
        return { accepted: false, reason: "wrong step" };
    }

    papers[paper] = nextStatus;

    if (action === "CREATE") {
        creators[paper] = user;
    }

    const record = {
        seq: seq++,
        paper,
        user,
        action,
        status: nextStatus
    };

    history.push(record);

    return { accepted: true, record };
}

// Submit an action
app.post("/api/events", (req, res) => {
    const { user, paper, action } = req.body;

    if (!user || !paper || !action) {
        return res.status(400).json({
            error: "user, paper and action are required"
        });
    }

    const result = processEvent({ user, paper, action });

    res.status(result.accepted ? 200 : 400).json(result);
});

// Get paper history
app.get("/api/history/:paper", (req, res) => {
    const paperHistory = history.filter(
        e => e.paper === req.params.paper
    );

    res.json({
        paper: req.params.paper,
        currentStatus: papers[req.params.paper] || "Not found",
        history: paperHistory
    });
});


initialize().then(() => {
    app.listen(5000, () => {
        console.log("Server running on http://localhost:5000");
    });
}).catch(console.error);
