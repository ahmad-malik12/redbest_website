import Reveal from "./Reveal";

/** "LABEL ———" over a large gold heading (Zouq .section-title). */
export default function SectionTitle({ label, title, id }: { label: string; title: string; id?: string }) {
  return (
    <Reveal className="container-bs zq-section-title">
      <h2>{label}</h2>
      <p id={id} role="heading" aria-level={3}>
        {title}
      </p>
    </Reveal>
  );
}
