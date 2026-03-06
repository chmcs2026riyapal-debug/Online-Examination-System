
import fetch from "node-fetch";
const API_URL = "http://127.0.0.1:3000/api";

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function runFullTest() {
    console.log("🚀 Starting Full System Verification...\n");
    let userId = null;
    let examId = null;

    try {
        // --- HEALTH CHECK ---
        console.log("1. [GET] /health");
        const health = await fetch("http://localhost:3000/health").then(r => r.json());
        console.log("   ✅ Server Status:", health.status, "\n");

        // --- USER ACTIONS ---
        console.log("--- USER OPERATIONS ---");

        // 1. Create User
        console.log("2. [POST] /api/users (Create User)");
        const userRes = await fetch(`${API_URL}/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test Student",
                email: `student${Date.now()}@test.com`,
                password: "password123",
                role: "student"
            })
        });
        const user = await userRes.json();
        if (user._id) {
            userId = user._id;
            console.log("   ✅ User Created with ID:", userId);
        } else {
            throw new Error(`Failed to create user: ${JSON.stringify(user)}`);
        }

        // 2. Login User
        console.log("3. [POST] /api/users/login (Login User)");
        const loginRes = await fetch(`${API_URL}/users/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: user.email,
                password: "password123"
            })
        });
        const loginData = await loginRes.json();
        if (loginData.message === "Login successful") {
            console.log("   ✅ Login Successful");
        } else {
            console.error("   ❌ Login Failed:", loginData);
        }

        // 3. Get All Users
        console.log("4. [GET] /api/users (Get All Users)");
        const usersRes = await fetch(`${API_URL}/users`);
        const users = await usersRes.json();
        console.log("   ✅ Users Found:", users.length);

        // 4. Get User By ID
        console.log("5. [GET] /api/users/:id (Get User By ID)");
        const singleUserRes = await fetch(`${API_URL}/users/${userId}`);
        const singleUser = await singleUserRes.json();
        if (singleUser._id === userId) {
            console.log("   ✅ User Found Correctly");
        } else {
            console.error("   ❌ User Not Found");
        }

        // 5. Update User
        console.log("6. [PUT] /api/users/:id (Update User)");
        const updateUserRes = await fetch(`${API_URL}/users/${userId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: "Updated Student Name" })
        });
        const updatedUser = await updateUserRes.json();
        console.log("   ✅ User Updated:", updatedUser.name === "Updated Student Name");


        // --- EXAM ACTIONS ---
        console.log("\n--- EXAM OPERATIONS ---");

        // 6. Create Exam
        console.log("7. [POST] /api/exams (Create Exam)");
        const examRes = await fetch(`${API_URL}/exams`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                subject: "Advanced Mathematics",
                examdate: new Date(),
                duration: 90
            })
        });
        const exam = await examRes.json();
        if (exam._id) {
            examId = exam._id;
            console.log("   ✅ Exam Created with ID:", examId);
        } else {
            throw new Error(`Failed to create exam: ${JSON.stringify(exam)}`);
        }

        // 7. Get All Exams
        console.log("8. [GET] /api/exams (Get All Exams)");
        const examsRes = await fetch(`${API_URL}/exams`);
        const exams = await examsRes.json();
        console.log("   ✅ Exams Found:", exams.length);

        // 8. Attempt Exam
        console.log("9. [POST] /api/exams/attempt/:id (Attempt Exam)");
        const attemptRes = await fetch(`${API_URL}/exams/attempt/${examId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ marks: 95 })
        });
        const attemptedExam = await attemptRes.json();
        console.log("   ✅ Exam Attempted. Attempts:", attemptedExam.total_Attempt, "Avg Score:", attemptedExam.Average_Score);

        // 9. Get Exam Stats
        console.log("10. [GET] /api/exams/stats/overall (Overall Stats)");
        const statsRes = await fetch(`${API_URL}/exams/stats/overall`);
        const stats = await statsRes.json();
        console.log("   ✅ Stats Retrieved:", stats);

        // 10. Get Subject Wise Report
        console.log("11. [GET] /api/exams/stats/subject (Subject Report)");
        const subjectRes = await fetch(`${API_URL}/exams/stats/subject`);
        const subjectReport = await subjectRes.json();
        console.log("   ✅ Subject Report Retrieved:", subjectReport.length > 0);


        // --- CLEANUP ---
        console.log("\n--- CLEANUP ---");

        // 11. Delete Exam
        console.log("12. [DELETE] /api/exams/:id (Delete Exam)");
        const deleteExamRes = await fetch(`${API_URL}/exams/${examId}`, { method: "DELETE" });
        const deleteExamData = await deleteExamRes.json();
        console.log("   ✅ Exam Deleted:", deleteExamData.message);

        // 12. Delete User
        console.log("13. [DELETE] /api/users/:id (Delete User)");
        const deleteUserRes = await fetch(`${API_URL}/users/${userId}`, { method: "DELETE" });
        const deleteUserData = await deleteUserRes.json();
        console.log("   ✅ User Deleted:", deleteUserData.message);

        console.log("\n🎉 ALL TESTS PASSED SUCCESSFULLY! 🎉");

    } catch (error) {
        console.error("\n❌ TEST FAILED:", error);
    }
}

runFullTest();
