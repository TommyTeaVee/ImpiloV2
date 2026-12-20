import CloudfrontGallery from "./MasterGallery";

export default function DemoGallery() {
  return (
    <CloudfrontGallery
      landscapesTop={[
        "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Sagery/landscape1.jpg"
      ]}
      portraits={[
        "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Sagery/portrait1.jpg",
        "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Sagery/portrait2.jpg",
        "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Sagery/portrait3.jpg"
      ]}
      embeds={[
        { type: "youtube", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
        { type: "instagram", url: "https://www.instagram.com/p/CsXQHjJLGzR/embed" }
      ]}
      landscapesBottom={[
        "https://pub-3b74daf955444cf484ba5da4777ce1ec.r2.dev/articles/models/Sagery/landscape2.jpg"
      ]}
    />
  );
}
