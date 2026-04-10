// 定義組別名稱與預設人數
const groupConfigs = [
    { name: "卡蒂狗", limit: 5 },
    { name: "小火龍", limit: 5 },
    { name: "新葉喵", limit: 5 },
    { name: "四季鹿", limit: 4 },
    { name: "波加曼", limit: 4 },
    { name: "呆呆獸", limit: 4 }
];

let students = []; // 存儲物件 { name, score }
let avoidPairs = [];
let finalAllocation = [];
let currentIndex = 0;

function toggleSettings() {
    document.getElementById("settings-modal").classList.toggle("hidden");
}

function saveAndRestart() {
    // 1. 解析學生資料 (姓名,點數)
    const studentText = document.getElementById("student-input").value;
    students = studentText.split('\n')
        .map(line => {
            const parts = line.split(',');
            return { name: parts[0].trim(), score: parseInt(parts[1]) || 0 };
        })
        .filter(s => s.name !== "");

    // 2. 解析排斥名單
    const avoidText = document.getElementById("avoid-input").value;
    avoidPairs = avoidText.split('\n')
        .map(line => line.split(',').map(s => s.trim()))
        .filter(p => p.length === 2);

    if (students.length !== 27) {
        if(!confirm(`目前偵測到 ${students.length} 人，非預設的 27 人，是否繼續？`)) return;
    }

    toggleSettings();
    generateBalancedGroups();
    
    // 重置畫面
    currentIndex = 0;
    document.getElementById("result").classList.add("hidden");
    document.getElementById("draw-btn").style.display = "inline-block";
    document.getElementById("student-display").innerText = `請 ${finalAllocation[0].student} 點擊白板`;
}

function generateBalancedGroups() {
    let attempts = 0;
    let success = false;

    while (!success && attempts < 500) {
        // 先將學生按點數從高到低排序
        let sortedStudents = [...students].sort((a, b) => b.score - a.score);
        
        // 初始化組別物件
        let allocation = groupConfigs.map(config => ({
            name: config.name,
            limit: config.limit,
            members: [],
            totalScore: 0
        }));

        success = true;

        // 貪心分配：依序將點數最高的學生放入目前總分最低且還有空位的組
        for (let student of sortedStudents) {
            // 找出還有空位的組，並按總分升序排序
            let availableGroups = allocation
                .filter(g => g.members.length < g.limit)
                .sort((a, b) => a.totalScore - b.totalScore);

            let placed = false;
            for (let targetGroup of availableGroups) {
                // 檢查排斥名單
                let hasConflict = avoidPairs.some(pair => {
                    const [p1, p2] = pair;
                    if (student.name === p1) return targetGroup.members.some(m => m.name === p2);
                    if (student.name === p2) return targetGroup.members.some(m => m.name === p1);
                    return false;
                });

                if (!hasConflict) {
                    targetGroup.members.push(student);
                    targetGroup.totalScore += student.score;
                    placed = true;
                    break;
                }
            }

            if (!placed) {
                success = false; // 這一輪分配失敗（排斥條件無法滿足），重來
                break;
            }
        }

        if (success) {
            // 將結果打亂順序，讓抽籤過程隨機
            finalAllocation = [];
            allocation.forEach(g => {
                g.members.forEach(m => {
                    finalAllocation.push({ student: m.name, group: g.name, groupScore: g.totalScore });
                });
            });
            finalAllocation.sort(() => 0.5 - Math.random());
        }
        attempts++;
    }
}

function drawNext() {
    const resDiv = document.getElementById("result");
    const btn = document.getElementById("draw-btn");
    
    if (currentIndex >= finalAllocation.length) {
        document.getElementById("student-display").innerText = "抽籤完畢！";
        btn.style.display = "none";
        resDiv.classList.add("hidden");
        return;
    }

    let data = finalAllocation[currentIndex];
    document.getElementById("student-display").innerText = `現在請 ${data.student} 抽籤`;
    document.getElementById("group-name").innerText = data.group;
    document.getElementById("group-total-info").innerText = `(本組實力評估總分：${data.groupScore})`;
    resDiv.classList.remove("hidden");
    
    currentIndex++;
    btn.innerText = "下一位";
}

// 初始化
window.onload = saveAndRestart;