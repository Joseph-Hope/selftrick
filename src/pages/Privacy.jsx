import { Link } from "react-router";
import { Heading, Page } from "../components/ui.jsx";
import { accountsOn } from "../lib/account.jsx";
import { useStore } from "../lib/store.jsx";

const Out = ({ href, children }) => <a className="font-bold underline underline-offset-4" href={href} target="_blank" rel="noreferrer">{children}</a>;

export default function Privacy() {
  const { s } = useStore();
  return (
    <Page title="Privacy" bare={!s.started} className={s.started ? "" : "pb-10"}>
      <Heading sub="What Selftrick keeps, where it is, and how to remove it.">Privacy</Heading>
      <div className="flex max-w-[46rem] flex-col gap-6">
        <section>
          <h2>Without an account</h2>
          <p className="soft">Everything you do is kept in this browser only. Selftrick has no ads and does not track you across other sites.</p>
        </section>
        {accountsOn && (
          <>
            <section>
              <h2>With an account</h2>
              <p className="soft">Your email, journey and plan, paths, lessons, active days, wishes with their pictures, spending notes, videos watched or reported, the notes you write on lessons and videos, and your flash cards are saved so they follow you to other devices. They are stored with Supabase, in Ireland. The app shows your progress and notes only to you. The people who run Selftrick see totals, such as how many people finished a course, and numbers below 5 are hidden. They look after the database, so they could reach what is stored there.</p>
            </section>
            <section>
              <h2>What never goes to your account</h2>
              <p className="soft">ADHD mode, daily checks, parked thoughts, focus sessions, and your text, colour, movement, sound and do not disturb settings. Some of these could say something about your health.</p>
            </section>
            <section>
              <h2>Your journal and progress photos</h2>
              <p className="soft">They stay in this browser unless you choose to keep a copy in your account. No feature lets anyone else open them. The people who run Selftrick could reach a copy in the database, as with your notes. Selftrick removes the place that a camera hides in a picture.</p>
            </section>
            <section>
              <h2>Reporting a video</h2>
              <p className="soft">If you are signed in, Selftrick keeps which video you reported and why. The people who run Selftrick see the reason in the app, not your name.</p>
            </section>
            <section>
              <h2>Working with a friend</h2>
              <p className="soft">Your first name, if you give one, your task and the time left pass through Supabase to the person with the link. Selftrick does not save them.</p>
            </section>
            <section>
              <h2>Videos from YouTube</h2>
              <p className="soft">Selftrick uses YouTube API Services to find videos. The pictures you see before a video plays come through Selftrick’s own server, so YouTube does not see you. Your browser does not contact YouTube until you play one. After you press play on a video in Today, or switch it on yourself, videos in Today start by themselves without sound. You can switch that off under You, in What my feed knows. When a video plays, YouTube can see that you are watching, under <Out href="https://policies.google.com/privacy">Google’s privacy policy</Out>. By watching, you agree to <Out href="https://www.youtube.com/t/terms">YouTube’s Terms of Service</Out>.</p>
            </section>
          </>
        )}
        <section>
          <h2>Running the site</h2>
          <p className="soft">Like any website, the company that hosts Selftrick, Vercel, receives your internet address when you open it.</p>
        </section>
        <section>
          <h2>See it or remove it</h2>
          <p className="soft">The You page lets you download everything in one file and delete everything. Deleting your account removes what is saved in it, and cannot be undone. A copy may stay in the browser of another device you used until you delete it there.</p>
        </section>
      </div>
      <Link to={s.started ? "/you" : "/"} className="link self-start">Back</Link>
    </Page>
  );
}
