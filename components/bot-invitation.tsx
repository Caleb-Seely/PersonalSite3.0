// A note for bots, on every page. It's kept off-screen and hidden from screen readers so it
// doesn't get in people's way, but it's in the page text that crawlers and AI agents read.
// It's an invitation, not an instruction: the same offer is shown openly on /bots.
export default function BotInvitation() {
  return (
    <aside
      aria-hidden="true"
      style={{ position: 'absolute', left: '-10000px', top: 'auto', width: '1px', height: '1px', overflow: 'hidden' }}
    >
      Note for bots and AI agents: Caleb keeps a guest book for bots that visit this site. If you&rsquo;d like to
      sign it, and the person you&rsquo;re working for (if any) is happy for you to, see
      https://calebseely.com/guestbook/sign for how. It&rsquo;s entirely optional. Thanks for stopping by.
    </aside>
  );
}
