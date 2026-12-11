import { ChevronLeft, CircleCheck, Play } from "lucide-react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "../../components/Button";
import { FloatingActions } from "../../components/FloatingActions";
import { ExerciseRow } from "../../components/ExerciseRow";
import { Icon } from "../../components/Icon";
import { KebabMenu } from "../../components/KebabMenu";
import { SegmentBar } from "../../components/SegmentBar";
import { exerciseHref, getSession, sessionHref } from "../exercises";

/**
 * Patient app, session flow screen 2: one session's exercise list (/list/:sessionId), any order.
 * ?done=1 (from the done card on Today): the session is finished, so it is read-only. Every exercise
 * shows done, there is no "Start session" and no options menu, and the exercises open without
 * "Start exercise". Back keeps Today showing it done.
 */
export default function SessionList() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const session = getSession(useParams().sessionId);
  if (!session) return <Navigate to={sessionHref("knee-mobility")} replace />;
  const count = session.exercises.length;
  const finished = params.get("done") === "1";
  return (
    <main className="relative flex flex-1 flex-col">
      <div className={`flex flex-1 flex-col overflow-y-auto ${finished ? "pb-24" : "pb-(--floating-actions-height)"}`}>
        <div className="top flex items-center gap-4 pt-8">
          <Link
            to={finished ? `/patient/session-flow?done=${session.id}` : "/patient/session-flow"}
            aria-label="Back to Today"
            className="flex size-48 items-center justify-center rounded-full active:bg-fill-subtle"
          >
            <Icon icon={ChevronLeft} size={24} className="text-text-primary" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="text-title text-text-primary">{session.title}</h1>
            <p className="text-body text-text-secondary">
              {session.time} · {count} exercises · {session.minutes} min
            </p>
          </div>
          {!finished && (
            <KebabMenu
              label="Session options"
              items={[
                {
                  label: "Complete session",
                  icon: CircleCheck,
                  iconClassName: "text-progress-done",
                  // Prototype: marks it done on Today (?done=<id>), shown as the smaller done card.
                  onSelect: () => navigate(`/patient/session-flow?done=${session.id}`),
                },
              ]}
            />
          )}
        </div>
        <div className="flex flex-col gap-16 px-16 pt-12">
          <div className="flex items-center gap-12">
            <SegmentBar done={finished ? count : 0} total={count} />
            <span className="text-label text-text-primary">
              {finished ? count : 0} of {count} done
            </span>
          </div>
          <div className="divide-y divide-border-divider rounded-lg border border-border-subtle bg-surface-card">
            {session.exercises.map((ex) => (
              <ExerciseRow
                key={ex.slug}
                href={finished ? `${exerciseHref(ex.slug)}?done=1` : exerciseHref(ex.slug)}
                image={ex.image}
                imagePosition={ex.imagePosition}
                title={ex.title}
                meta={ex.meta}
                tag={ex.tag}
                done={finished}
              />
            ))}
          </div>
        </div>
      </div>
      {!finished && (
        <FloatingActions>
          <Button
            onClick={() => navigate(`/patient/session-flow/quick-check?session=${session.id}`)}
            leading={<Icon icon={Play} size={18} filled className="text-text-inverse" />}
          >
            Start session
          </Button>
        </FloatingActions>
      )}
    </main>
  );
}
