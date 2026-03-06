
import http from "http";

const HOST = "127.0.0.1";
const PORT = 3000;

function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: HOST,
            port: PORT,
            path: path,
            method: method,
            headers: {
                "Content-Type": "application/json",
            },
        };

        if (data) {
            options.headers["Content-Length"] = Buffer.byteLength(JSON.stringify(data));
        }

        const req = http.request(options, (res) => {
            let body = "";
            res.on("data", (chunk) => body += chunk);
            res.on("end", () => {
                try {
                    const json = JSON.parse(body);
                    resolve({ status: res.statusCode, body: json });
                } catch (e) {
                    resolve({ status: res.statusCode, body: body });
                }
            });
        });

        req.on("error", (e) => reject(e));

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function runNativeTest() {
    console.log("🚀 Starting Native Verification...\n");
    let userId = null;
    let examId = null;

    try {
        // 1. Health
        console.log("1. [GET] /health");
        const health = await request("GET", "/health");
        console.log("   Status:", health.status, health.body.status || health.body);

        // 2. Create User
        console.log("\n2. [POST] /api/users");
        const user = await request("POST", "/api/users", {
            name: "Native Test User",
            email: `native${Date.now()}@test.com`,
            password: "password123",
            role: "student"
        });
        if (user.body._id) {
            userId = user.body._id;
            console.log("   ✅ User Created:", userId);
        } else {
            console.error("   ❌ User Create Failed:", user.body);
        }

        // 3. Login
        console.log("\n3. [POST] /api/users/login");
        const login = await request("POST", "/api/users/login", {
            email: user.body.email,
            password: "password123"
        });
        console.log("   Login:", login.body.message);

        // 4. Create Exam
        console.log("\n4. [POST] /api/exams");
        const exam = await request("POST", "/api/exams", {
            subject: "Native Physics",
            examdate: new Date(),
            duration: 60
        });
        if (exam.body._id) {
            examId = exam.body._id;
            console.log("   ✅ Exam Created:", examId);
        } else {
            console.error("   ❌ Exam Create Failed:", exam.body);
        }

        if (examId) {
            // 5. Attempt Exam
            console.log("\n5. [POST] /api/exams/attempt/:id");
            const attempt = await request("POST", `/api/exams/attempt/${examId}`, { marks: 88 });
            console.log("   Attempts:", attempt.body.total_Attempt);

            // 6. Stats
            console.log("\n6. [GET] /api/exams/stats/overall");
            const stats = await request("GET", "/api/exams/stats/overall");
            console.log("   Stats:", stats.body);
        }

        console.log("\n🎉 Native Verification Complete!");
    } catch (e) {
        console.error("Test Failed:", e);
    }
}

runNativeTest();
