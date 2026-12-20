import React from "react";

// CloudFront image URLs
const heroImage =
  "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/597691611_33189645833982700_8225491170054498505_n.jpg";

const storyImages = [
  "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/594508902_3532804803526203_322427045526266923_n.jpg",
  //"https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/mallory-story-2.jpg"
];

const galleryImages = [
  "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/gallery/597666477_836852952667707_4298157008924795889_n.jpg",
  "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/gallery/597691611_33189645833982700_8225491170054498505_n.jpg",
 "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/597365457_25633973229561269_6284949099148431428_n.jpg",
  "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/gallery/4.jpg",
  "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/gallery/5.jpg",
  "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Mallory/gallery/6.jpg"
];

export default function MalloryEditorial() {
  return (
    <article
      style={{ overflowY: "auto", maxHeight: "180vh" }}
      className="editorial-page uk-article glass-card gradient-gloss"
    >
      {/* Header */}
      <header className="article-header editorial-header theme-red-wine uk-light ">
        <h1>Mallory Gilmartin</h1>
        <h4 className="article-subtitle">
          Fashion Model · Brand Representative · Creative Founder, Florida, US
        </h4>
        
      </header>

      {/* Hero Image */}
      <section className="article-hero editorial-header glass-card uk-border-rounded">
        <img className="uk-border-rounded" src={heroImage} alt="Mallory Editorial Hero" />
    

      {/* Story Images */}  </section>
      <section
        className="story-images-grid uk-grid-small uk-child-width-1-2@m"
        uk-grid="true"
      >
        <blockquote className="editorial-quote" >
          Confidence in motion. Storytelling through fashion.
        </blockquote>
        {storyImages.map((img, i) => (
          <div key={i} className="">
            <img className="uk-border-circle" src={img} alt={`Mallory Story ${i + 1}`} />
          </div>
        ))}
      </section>

      {/* Editorial Content */}
      <section className="article-content">
        <div className="article-text">
          <h2>Editorial Bio</h2>
          <p className="uk-dropcap">
            I am a Florida-based fashion model with hands-on experience in
            photoshoots, promotional modeling, brand representation, and
            creative-led events. I approach every project with intention,
            confidence, and professionalism, using fashion as a medium for
            storytelling and visual impact.
          </p>

          <p>
            My presence in front of the camera is grounded in adaptability and
            emotional range. Whether working on editorial concepts or brand
            activations, I focus on delivering imagery that feels authentic,
            expressive, and aligned with the narrative of each collaboration.
          </p>

          <h2>Creative Direction & Community</h2>
          <p>
            I am the founder of <strong>Booked &amp; Busy</strong>, a creative
            platform designed to connect models, photographers, and brands to
            produce high-impact visuals and meaningful collaborations.
          </p>

          <p>
            Building creative ecosystems is a core part of my work. I believe
            fashion is strongest when it is collaborative, inclusive, and
            driven by shared vision.
          </p>

          <h2>Vision & Aspirations</h2>
          <p>
            My long-term goals include representing iconic global brands,
            walking and modeling for <strong>Victoria’s Secret</strong>, and
            appearing on the cover of <strong>Sports Illustrated</strong>.
          </p>

          <p>
            As I grow, my focus remains on elevating both my personal career
            and the creatives I work alongside — creating opportunities,
            visibility, and lasting impact through fashion.
          </p>
        </div>
      </section>

    
      {/* Footer */}
      <footer className="article-footer">
        IMPILO MAGAZINE • 2025
      </footer>
    </article>
  );
}
