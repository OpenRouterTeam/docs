export const ProviderDataRetentionTable = () => {
  // invariant: Mintlify evaluates exported snippets separately, so component bodies cannot use module-level helpers.
  const formatRetention = (policy) => {
    if (typeof policy?.retainsPrompts !== "boolean") {
      return "Unknown";
    }
    if (!policy.retainsPrompts || policy.retentionDays === 0) {
      return policy.safetyRetention ? "Safety Retention" : "Zero retention";
    }
    return policy.retentionDays == null ? "Retained for an unknown period" : `Retained for ${policy.retentionDays} days`;
  };

  const renderTrainingStatus = (isTraining) => {
    if (typeof isTraining !== "boolean") return "Unknown";
    return isTraining ? (
      <>
        <span className="text-red-500">✕</span> May train
      </>
    ) : (
      <>
        <span className="text-green-500">✓</span> Does not train
      </>
    );
  };

  const [providers, setProviders] = useState(null);
  const [didError, setDidError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://openrouter.ai/api/frontend/v1/public/catalog/all-providers", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((body) => setProviders(body.data ?? []))
      .catch((err) => {
        if (err.name !== "AbortError") setDidError(true);
      });
    return () => controller.abort();
  }, []);

  if (didError) {
    return <p>Provider data-retention policies could not be retrieved at this time.</p>;
  }

  if (providers === null) {
    return <div className="bg-muted h-40 w-full animate-pulse rounded-lg" />;
  }

  const rows = [...providers].sort((a, b) => a.displayName.localeCompare(b.displayName));

  return (
    <table>
      <thead>
        <tr>
          <th>Provider</th>
          <th>Data Retention</th>
          <th>Train on Prompts</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((provider) => {
          const policy = provider.isProvisional ? undefined : provider.dataPolicy;
          return (
            <tr key={provider.name}>
              <td style={{ minWidth: 0, overflowWrap: "anywhere" }}>{provider.displayName}{provider.isProvisional && " (provisional)"}</td>
              <td style={{ minWidth: 0 }}>{formatRetention(policy)}</td>
              <td style={{ minWidth: 0 }}>{renderTrainingStatus(policy?.training)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
