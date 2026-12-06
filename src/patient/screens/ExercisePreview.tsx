import { useNavigate } from "react-router";
import heelSlides from "../../assets/heel-slides.jpg";
import { PreviewSheet } from "../../components/PreviewSheet";
import { SessionListBody } from "./SessionList";

/** Patient app, session flow screen 4: exercise preview sheet, open over the list. */
export default function ExercisePreview() {
  const navigate = useNavigate();

  return (
    <main className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none flex flex-1 flex-col">
        <SessionListBody />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-text-primary/45" />
      <PreviewSheet
        title="Heel slides"
        subtitle="Lying on your back · knee bend"
        image={heelSlides}
        imagePosition="52% 60%"
        durationLabel="0:24 demo"
        sets="3"
        reps="8"
        hold="2 s"
        adjustment={{
          title: "Lighter today: 8 reps instead of 10",
          body: "Your knee felt sore after Thursday. Still within the plan Vesela set.",
        }}
        cues={["Keep your heel on the bed as it slides", "Bend only as far as it feels OK"]}
        onClose={() => navigate("/patient/session-flow/list")}
        ctaLabel="Start this exercise"
      />
    </main>
  );
}
