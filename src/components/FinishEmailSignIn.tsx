import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../config/firebase';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';

export default function FinishEmailSignIn() {
    const nav = useNavigate();
    const [error, setError] = useState<string>("");

    useEffect(() => {
        async function go() {
            try {
                if (!isSignInWithEmailLink(auth, window.location.href)) {
                    setError("Invalid or expired link.");
                    return;
                }

                let email = window.localStorage.getItem('emailForSignIn') || "";
                if (!email) email = window.prompt('Confirm your email for sign-in') || "";
                if (!email) {
                    setError("Email is required to complete sign-in.");
                    return;
                }

                await signInWithEmailLink(auth, email, window.location.href);
                window.localStorage.removeItem('emailForSignIn');
                nav('/dashboard');
            } catch (e: unknown) {
                console.error(e);
                const msg =
                    e instanceof Error
                        ? e.message
                        : typeof e === 'string'
                            ? e
                            : "Could not complete sign-in.";
                setError(msg);
            }
        }
        void go();
    }, [nav]);

    return (
        <div style={{ padding: 24 }}>
            {error ? <p style={{ color: 'crimson' }}>{error}</p> : <p>Finishing sign-in…</p>}
        </div>
    );
}
