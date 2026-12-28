
const fs = require("fs");
const csv = require("csv-parser");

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

async function main() {
    const users = await readCSV("users.csv");
    const events = await readCSV("events.csv");

    const roles = {};
    users.forEach(u => roles[u.user] = u.role);

    events.sort((a, b) => Number(a.seq) - Number(b.seq));

    const papers = {};
    const creators = {};
    const returned = new Set();

    let notAllowed = 0;
    let wrongStep = 0;

    for (const e of events) {
        const role = roles[e.user];
        const action = e.action;
        const paper = e.paper;

        const permissions = {

            faculty: ["CREATE", "SUBMIT"],
            verifier: ["VERIFY", "RETURN"],
            admin: ["APPROVE", "RETURN"]
        };

        if (
            !permissions[role] ||
            !permissions[role].includes(action) ||
            (action === "SUBMIT" && creators[paper] !== e.user)
        ) {
            notAllowed++;
            continue;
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
            wrongStep++;
            continue;
        }

        papers[paper] = nextStatus;

        if (action === "CREATE") {
            creators[paper] = e.user;
        }

        if (action === "RETURN") {
            returned.add(paper);
        }
    }

    const counts = {
        Draft: 0,
        Submitted: 0,
        Verified: 0,
        Approved: 0
    };

    Object.values(papers).forEach(status => counts[status]++);

    let approvedReturned = 0;

    for (const paper in papers) {
        if (papers[paper] === "Approved" && returned.has(paper)) {
            approvedReturned++;
        }
    }

    console.log("Not allowed:", notAllowed);
    console.log("Wrong step:", wrongStep);
    console.log("Final status counts:", counts);
    console.log("Approved papers returned:", approvedReturned);
}

main().catch(console.error);
