let botDataAmount = 5;
let botDataOperations = [
    (data, input1i, input2i)=>{return data[input1i];},
    (data, input1i, input2i)=>{return data[input1i]+data[input2i];},
    (data, input1i, input2i)=>{return data[input1i]-data[input2i];},
    (data, input1i, input2i)=>{return data[input1i]*data[input2i];},
    (data, input1i, input2i)=>{return data[input1i]/data[input2i];},
    (data, input1i, input2i)=>{return data[input1i]**data[input2i];}
];
let mutationCount = 5;
let mutationRate = 0.2;
let programLengthScoreStep = 20;
let saveDataProbability = 0.3;
let bestBotsCount = 20;
let trialsPerBot = 1;

let bots = [];
for (let i=0; i<bestBotsCount**2; i++) {
    let data = [];
    for (let i=0; i<botDataAmount; i++) {
        data.push(Math.floor(Math.random()*20)-10);
    }
    let program = [];
    for (let i=0; i<3; i++) {
        program.push(...newBotProgramStep());
    }
    bots.push({
        defaultData: data.slice(),
        data: data.slice(),
        program: program,
        input: [],
        output: [],
        score: 0
    });
}

function runBotProgram(bot, input){
    bot.input = input.slice();
    bot.data = bot.defaultData.slice();
    bot.data.splice(0, input.length, ...input);
    for (let i=0; i<bot.program.length; i+=4) {
        bot.data[bot.program[i]] = botDataOperations[bot.program[i+3]](bot.data, ...bot.program.slice(i+1, i+3));
    }
    bot.output = [bot.data[botDataAmount-1]];
}

function newInput(){
    return [Math.floor(Math.random()*10000), Math.floor(Math.random()*10000)];
}

function runBotProgramSaveDefaultData(bot, input){
    let newDefaultData = bot.defaultData.slice();
    bot.input = input.slice();
    bot.data.splice(0, input.length, ...input);
    for (let i=0; i<bot.program.length; i+=4) {
        bot.data[bot.program[i]] = botDataOperations[bot.program[i+3]](bot.data, ...bot.program.slice(i+1, i+3));
        if (Math.random() < saveDataProbability*4/bot.program.length) {
            newDefaultData[Math.floor(Math.random()*newDefaultData.length)] = bot.data[Math.floor(Math.random()*bot.data.length)];
        }
    }
    bot.defaultData = newDefaultData.slice();
    bot.output = [bot.data[botDataAmount-1]];
}

function getBestBots(){
    for (let i=0; i<bots.length; i++) {
        for (let j=0; j<trialsPerBot; j++) {
            let a = Math.floor(Math.random()*10000);
            let b = Math.floor(Math.random()*10000);
            runBotProgram(bots[i], [a, b]);
            bots[i].score += 100/Math.abs(bots[i].output[0]-(a**3/b**2));
            if (bots[i].score == Infinity) {
                bots[i].score = 10**9;
            }
            bots[i].score -= Math.floor(bots[i].program.length/(4*programLengthScoreStep));

        }
    }
    let botsCopy = bots.slice();
    let bestBots = [];
    while (bestBots.length < bestBotsCount) {
        let highestScore = -Infinity;
        for (let i=0; i<botsCopy.length; i++) {
            if (botsCopy[i].score > highestScore) {
                highestScore = botsCopy[i].score;
            }
        }
        for (let i=0; i<botsCopy.length; i++) {
            if (botsCopy[i].score == highestScore) {
                bestBots.push(botsCopy[i]);
                botsCopy.splice(i, 1);
                i --;
            }
        }
    }
    return bestBots.slice(0, bestBotsCount);
}

function generateNewBots(bestBots){
    let newBots = [];
    for (let i=0; i<bestBotsCount; i++) {
        for (let j=0; j<bestBotsCount; j++) {
            let newBot = copyBot(bestBots[j]);
            runBotProgramSaveDefaultData(newBot, newInput());
            for (let k=0; k<mutationCount; k++) {
                if (Math.random() < mutationRate && newBot.program.length > 0) {
                    newBot.program.splice(Math.floor(Math.random()*newBot.program.length/4)*4, 4);
                }
                if (Math.random() < mutationRate) {
                    newBot.program.splice(Math.floor(Math.random()*newBot.program.length/4)*4, 0, ...newBotProgramStep());
                }
            }
            newBots.push(newBot);
        }
    }
    return newBots;
}

function copyBot(bot){
    return {
        defaultData: bot.defaultData.slice(),
        data: bot.defaultData.slice(),
        program: bot.program.slice(),
        input: [],
        output: [],
        score: 0
    };
}

function newBotProgramStep(){
    let program = []
    for (let j=0; j<3; j++) {
            program.push(Math.floor(Math.random()*botDataAmount));
        }
    program.push(Math.floor(Math.random()*botDataOperations.length));
    return program;
}

for (let i=0; i<10000; i++) {
    bots = generateNewBots(getBestBots());
}
console.log(getBestBots(bots));