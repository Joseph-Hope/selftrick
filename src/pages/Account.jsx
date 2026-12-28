import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Heading, Page, Split } from "../components/ui.jsx";
import { accountsOn, codesOn, useAccount } from "../lib/account.jsx";
import { onlyHere } from "../lib/journal.js";
import { useStore } from "../lib/store.jsx";

const why = (e) => {
  if (e.code === "over_email_send_rate_limit" || e.status === 429) return "Too many emails were sent. Wait a few minutes, then try again.";
  if (e.code === "email_address_not_authorized") return "Selftrick can’t send email to this address yet. Your progress is still safe in this browser.";
  if (e.code === "email_address_invalid" || e.code === "validation_failed") return "That email address does not look right. Check it and try again.";
  return "That did not work. Check your connection and try again.";
};

export default function Account() {
  const { user, ready } = useAccount();
  const { s } = useStore();
  if (!accountsOn) return <Navigate to="/" replace />;
  return (
    <Page title={user ? "My account" : "Save my progress"} bare={!s.started} className={s.started ? "" : "pb-10"}>
      {!ready ? <p role="status" className="soft">One moment</p> : user ? <SignedIn /> : <SignIn />}
    </Page>
  );
}

function SignIn() {
  const { sendEmail, useCode: enterCode, linkFailed } = useAccount();
  const { s } = useStore();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(linkFailed ? "That link has expired or was already used. Ask for a new one." : "");
  const run = async (work) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(why(e));
    }
    setBusy(false);
  };
  const send = (e) => {
    e.preventDefault();
    const to = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(to)) return setError("Write your full email address, like name@example.com.");
    run(async () => {
      await sendEmail(to);
      setSent(to);
    });
  };
  const check = (e) => {
    e.preventDefault();
    run(() => enterCode(sent, code.replace(/\s/g, "")));
  };
  const problem = error && <p id="account-wrong" role="alert" className="font-semibold">{error}</p>;
  return (
    <>
      <Heading sub="Sign in with your email. There is no password to remember.">Save my progress</Heading>
      <Split>
        {sent ? (
          <div className="flex flex-col gap-5">
            <div role="status">
              <h2>Check your email</h2>
              <p className="soft">
                We sent {codesOn ? "a code" : "a sign-in link"} to <strong className="break-words">{sent}</strong>. {codesOn ? "" : "Open it on this device."}
              </p>
            </div>
            {codesOn && (
              <form onSubmit={check} noValidate className="flex flex-col gap-4">
                <label className="flex flex-col gap-2 font-bold">
                  Code from the email
                  <input className="field font-normal" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "account-wrong" : undefined} />
                </label>
                <button className="btn sm:w-fit sm:px-12" disabled={busy}>Sign in</button>
              </form>
            )}
            {problem}
            <button type="button" className="link self-start" onClick={() => { setSent(""); setError(""); }}>Use another email, or send it again</button>
          </div>
        ) : (
          <form onSubmit={send} noValidate className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 font-bold">
              Email
              <input type="email" className="field font-normal" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "account-wrong" : undefined} />
            </label>
            {problem}
            <button className="btn sm:w-fit sm:px-12" disabled={busy}>{busy ? "Sending" : `Email me a ${codesOn ? "code" : "link"}`}</button>
          </form>
        )}
        <WhatIsSaved />
      </Split>
      <Link to={s.started ? "/you" : "/"} className="link self-start">Not now</Link>
    </>
  );
}

const WhatIsSaved = () => (
  <section className="glass card flex flex-col gap-3">
    <h2>What goes in your account</h2>
    <p className="soft">Your email, journey and plan, paths, lessons, active days, wishes with their pictures, spending notes, videos watched or reported, your notes, your flash cards, your best game results, and your daily promise. Your journal and progress photos only if you choose that.</p>
    <h2>What stays on this device</h2>
    <p className="soft">ADHD mode, daily checks about stress or starting, parked thoughts, focus sessions, and your text, colour, movement, sound and do not disturb settings.</p>
    <p className="small">Other people using Selftrick can’t see your account. The people who run Selftrick could reach what is stored, so leave out anything you would not want kept. You can delete it all at any time. <Link to="/privacy" className="underline underline-offset-4">More about privacy</Link></p>
  </section>
);

const said = { saving: "Saving your progress", saved: "Your progress is saved", waiting: "Not saved yet. It will try again when you are online." };

function SignedIn() {
  const { user, status, signOut, deleteAccount, sync } = useAccount();
  const { s } = useStore();
  const go = useNavigate();
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lose, setLose] = useState(0); // journal entries that are only in this browser
  const leave = async () => {
    const n = lose ? 0 : await onlyHere().catch(() => 0);
    if (n) return setLose(n);
    run(signOut, "Your newest progress is not saved yet, so you are still signed in. Connect to the internet and try again.");
  };
  const run = async (work, sorry) => {
    setBusy(true);
    setError("");
    try {
      await work();
      go("/", { replace: true });
    } catch {
      setError(sorry);
      setBusy(false);
    }
  };
  return (
    <>
      <Heading>My account</Heading>
      <Split>
        <div className="flex flex-col gap-5">
          <div>
            <p className="font-bold break-words">{user.email}</p>
            <p role="status" className="soft">{said[status]}</p>
          </div>
          {status === "waiting" && <button type="button" className="btn line sm:w-fit" onClick={sync}>Try now</button>}
          <Link to={s.started ? "/today" : "/problem"} className="btn sm:w-fit sm:px-12">{s.started ? "Go to today" : "Start my journey"}</Link>
          <div>
            <button type="button" className="btn line sm:w-fit" disabled={busy} onClick={leave}>{lose ? "Sign out and delete them" : "Sign out"}</button>
            {lose > 0 && <p role="alert" className="mt-2 font-semibold">{lose === 1 ? "1 journal entry is" : `${lose} journal entries are`} only in this browser, and signing out deletes {lose === 1 ? "it" : "them"}. You can keep a copy in your account from your <Link to="/journal" className="underline underline-offset-4">journal</Link>, or download everything from You.</p>}
            <p className="small mt-2">Signing out clears Selftrick from this browser, including what stays only on this device. Your account keeps the rest.</p>
          </div>
          <button type="button" className="link self-start" onClick={() => setSure(true)}>Delete my account</button>
          {sure && (
            <div role="alert" className="flex flex-col gap-3">
              <p className="font-semibold">Delete your account and everything in it, on every device? This cannot be undone.</p>
              <div className="flex flex-wrap gap-2.5">
                <button type="button" className="btn" disabled={busy} onClick={() => run(deleteAccount, "Your account was not deleted. Check your connection and try again.")}>Delete my account</button>
                <button type="button" className="btn line" onClick={() => setSure(false)}>Keep it</button>
              </div>
            </div>
          )}
          {error && <p role="alert" className="font-semibold">{error}</p>}
        </div>
        <WhatIsSaved />
      </Split>
    </>
  );
}
