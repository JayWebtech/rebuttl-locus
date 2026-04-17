import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const judges = [
    {
        id: "judge_01",
        personality: "The Logician",
        scoringBias: "Weights logic heavily (40/30/30)",
        envKey: "LOCUS_JUDGE_01_WALLET"
    },
    {
        id: "judge_02",
        personality: "The Orator",
        scoringBias: "Weights persuasion heavily (30/30/40)",
        envKey: "LOCUS_JUDGE_02_WALLET"
    },
    {
        id: "judge_03",
        personality: "The Editor",
        scoringBias: "Weights clarity heavily (30/40/30)",
        envKey: "LOCUS_JUDGE_03_WALLET"
    },
    {
        id: "judge_04",
        personality: "The Pragmatist",
        scoringBias: "Equal weights (33/33/33)",
        envKey: "LOCUS_JUDGE_04_WALLET"
    },
    {
        id: "judge_05",
        personality: "The Devil's Advocate",
        scoringBias: "Contrarian — rewards bold claims",
        envKey: "LOCUS_JUDGE_05_WALLET"
    }
];
async function main() {
    for (const j of judges) {
        const addr = process.env[String(j.envKey)] ??
            "0x0000000000000000000000000000000000000001";
        await prisma.fixedJudge.upsert({
            where: { id: j.id },
            create: {
                id: j.id,
                personality: j.personality,
                scoringBias: j.scoringBias,
                locusWalletAddress: addr
            },
            update: {
                personality: j.personality,
                scoringBias: j.scoringBias,
                locusWalletAddress: addr
            }
        });
    }
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
