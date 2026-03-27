export default function NoticesStrip({ notices }) {
  return (
    <section className="section section--tight">
      <div className="container notice-strip">
        {notices?.length ? notices.map((notice) => (
          <p key={notice}>{notice}</p>
        )) : <p className="notice-strip__empty">Important service updates and notices will appear here when the live feed is connected.</p>}
      </div>
    </section>
  );
}
