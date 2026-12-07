"use client";

import { use, useEffect, useState } from "react";
import { errorMessage, quizApi, type Delivery } from "../../client";
import QuizRunner from "../../QuizRunner";
import { Alert } from "../../ui";

export default function Preview({ params }: { params: Promise<{ cid: string; qid: string }> }) {
  const { cid, qid } = use(params);
  const [quiz, setQuiz] = useState<Delivery>();
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    quizApi(cid, qid).preview().then(
      (response) => { if (current) setQuiz(response); },
      (error) => { if (current) setError(errorMessage(error)); },
    );
    return () => { current = false; };
  }, [cid, qid]);

  if (!quiz) return error ? <Alert message={error} /> : <p>Loading preview&hellip;</p>;
  return <QuizRunner preview delivery={quiz}
    back={"/courses/" + encodeURIComponent(cid) + "/quizzes/" + qid + "/edit/questions"}
    backLabel="Edit Quiz"
    update={async (answers) => ({ latest: await quizApi(cid, qid).grade(answers) })} />;
}
