import { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import api from '../lib/api';

const SCRIPT_ID = 'google-gsi-script';
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let scriptPromise = null;

const loadGoogleScript = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      let script = document.getElementById(SCRIPT_ID);
      if (!script) {
        script = document.createElement('script');
        script.id = SCRIPT_ID;
        script.src = SCRIPT_SRC;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', () => resolve());
      script.addEventListener('error', () => {
        scriptPromise = null;
        reject(new Error('Could not load Google sign-in. Check your internet connection.'));
      });
    });
  }
  return scriptPromise;
};

/**
 * Shows the official "Continue with Google" button.
 * text: 'signin_with' on the Login page, 'signup_with' on the Register page.
 * onCredential(credential) receives the Google ID token after the user picks an account.
 */
export default function GoogleAuthButton({ text = 'signin_with', onCredential }) {
  const holderRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    let cancelled = false;

    api
      .get('/auth/config')
      .then(async ({ data }) => {
        if (cancelled) return;
        if (!data.googleEnabled || !data.googleClientId) {
          setStatus('unconfigured');
          return;
        }
        try {
          await loadGoogleScript();
        } catch (error) {
          if (cancelled) return;
          setMessage(error.message);
          setStatus('error');
          return;
        }
        if (cancelled) return;
        window.google.accounts.id.initialize({
          client_id: data.googleClientId,
          callback: (response) => callbackRef.current?.(response.credential),
          ux_mode: 'popup',
        });
        setStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setMessage('Could not check Google sign-in right now.');
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (status !== 'ready' || !holderRef.current || !window.google?.accounts?.id) return;
    holderRef.current.innerHTML = '';
    window.google.accounts.id.renderButton(holderRef.current, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text,
      logo_alignment: 'left',
      width: 300,
    });
  }, [status, text]);

  if (status === 'unconfigured') {
    return (
      <div className="flex items-start gap-2 rounded-xl bg-cream px-3 py-2.5 text-xs text-ink/60">
        <Info size={14} className="mt-0.5 shrink-0 text-orange" />
        <span>
          Google sign-in is not set up yet. Add <code className="font-semibold">GOOGLE_CLIENT_ID</code> to{' '}
          <code className="font-semibold">server/.env</code> and restart the server. Until then, use email and
          password below.
        </span>
      </div>
    );
  }

  if (status === 'error') {
    return <div className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">{message}</div>;
  }

  return (
    <div>
      <div ref={holderRef} className="flex justify-center" />
      {status === 'loading' && (
        <div className="flex h-11 w-full animate-pulse items-center justify-center rounded-full border border-orange/15 bg-white text-sm font-semibold text-ink/40">
          Loading Google sign-in...
        </div>
      )}
    </div>
  );
}
