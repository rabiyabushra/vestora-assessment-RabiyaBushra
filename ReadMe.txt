
PS C:\Users\Student\Desktop\Rabiya\solution> node solution.js
Not allowed: 71
Wrong step: 33
Final status counts: { Draft: 7, Submitted: 9, Verified: 8, Approved: 16 }
Approved papers returned: 8
PS C:\Users\Student\Desktop\Rabiya\solution> 


Step 1 : 
Based on the solution.js file present in the solution folder to answer the questions presentr in step1 :

1. 71 events were refused as not allowed
   33 events were refused as wrong step

2. The number of papers at each step at the end are
   Draft: 7 papers
   Submitted: 9 papers
   Verified: 8 papers
   Approved: 16 papers 

3. 8 Approved papers have been returned atleast once


Step 2: 
created frontend folder used node.js and made a simple ui which displays 
an error message if paper is not found and also shows the current status if paper is not found and alos shows the approval history

in the test file named test-api.js thye info about Paper P101 is given which when serach in the frontend shows the current status and then the approval history



The given problem:
A college moves question papers through fixed steps. The log also contains actions by people who 
were not allowed to do them.
approach for step 1:
in the file solution.js 
1) import the csv(events and user) using csv parser
2) splitting and labeling the contents that is columns of csv and then assigning the roles that is faculty: ["CREATE", "SUBMIT"],
            verifier: ["VERIFY", "RETURN"],
            admin: ["APPROVE", "RETURN"]

3) then checking with the conditions if the role or user is present in the users.csv
4) then used switch case statement to statisfy the ocnditions such as 
Faculty: CREATE a new paper (it becomes Draft), and SUBMIT a Draft that they created 
(Submitted).
• Verifier: VERIFY a Submitted paper (Verified), or RETURN it (Draft).
• Admin: APPROVE a Verified paper (Approved), or RETURN it (Draft)
4) and also checked the  First check the person: the wrong role, or a SUBMIT by faculty who did not create that paper, is 
refused as “not allowed”.
• If the person is allowed but the paper is not at the right step, or does not exist, it is refused as 
“wrong step”.

for step 2)
created a node.js application with simple ui and modified App.jsx and App.css
frontend runs on http://localhost:5173 
and server.js runs http://localhost:5000   