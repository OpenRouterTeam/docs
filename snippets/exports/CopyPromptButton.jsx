export const CopyPromptButton = ({ prompt, buttonLabel = "Copy prompt" }) => {
  const [feedback, setFeedback] = useState(null);
  const latestAttempt = useRef(0);

  const handleClick = async () => {
    const attempt = ++latestAttempt.current;
    setFeedback(null);
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      if (attempt === latestAttempt.current) setFeedback("Could not copy");
      return;
    }
    if (attempt !== latestAttempt.current) return;

    setFeedback("Copied");
    setTimeout(() => {
      if (attempt === latestAttempt.current) setFeedback(null);
    }, 2_000);
  };

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={handleClick}
        aria-live="polite"
        className="border-border inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-semibold cursor-pointer border-green-200 dark:border-green-900"
      >
        {feedback ?? buttonLabel}
      </button>
    </div>
  );
};
