import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { auth } from '../config/firebase';

export default function FinishEmailSignIn() {
    const nav = useNavigate();
    const [err, setErr] = useState('');

    useEffect(() => {
        (async () => {
            try {
                if (!isSignInWithEmailLink(auth, window.location.href)) {
                    setErr('Invalid or expired link.'); return;
                }
                let email = localStorage.getItem('emailForSignIn') || '';
                if (!email) email = prompt('Confirm your email') || '';
                if (!email) { setErr('Email required.'); return; }

                await signInWithEmailLink(auth, email, window.location.href);
                localStorage.removeItem('emailForSignIn');
                nav('/dashboard');
            } catch (e: unknown) {
                const error = e as Error;
                setErr(error.message || 'Could not complete sign-in.');
            }
        })();
    }, [nav]);

    return <div style={{ padding: 24 }}>{err ? <p style={{ color: '#b00' }}>{err}</p> : 'Finishing sign-in…'}</div>;
}