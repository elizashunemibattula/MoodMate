import { db } from "../config/firebase";
import { doc, setDoc } from "firebase/firestore";
import { sha256Hex, randomSalt, pbkdf2Hex } from "../lib/security";

export async function afterSignupWriteSQ(
    uid: string,
    email: string,
    securityQuestion: string,
    securityAnswer: string
) {
    const emailLower = email.trim().toLowerCase();
    const emailHash = await sha256Hex(emailLower);

    const answerTrimmed = securityAnswer.trim();          
    const answerSalt = randomSalt(16);
    const answerHash = await pbkdf2Hex(answerTrimmed, answerSalt);

    await setDoc(doc(db, "users", uid), {
        uid,
        email: emailLower,
        emailLower,
        securityQuestion,
        securityAnswerHash: answerHash,
        securityAnswerSalt: answerSalt,
        updatedAt: Date.now(),
    }, { merge: true });

    await setDoc(doc(db, "public_sq", emailHash), {
        uid,
        emailHash,
        question: securityQuestion,
        answerHash,
        answerSalt,
    });
}
