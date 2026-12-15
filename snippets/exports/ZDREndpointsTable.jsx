export const ZDREndpointsTable = () => {
  const [endpoints, setEndpoints] = useState(null);
  const [didError, setDidError] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://openrouter.ai/api/v1/endpoints/zdr", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(({ data }) => {
        data.sort((a, b) => a.model_id.localeCompare(b.model_id) || a.tag.localeCompare(b.tag));
        setEndpoints(data);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setDidError(true);
      });
    return () => controller.abort();
  }, []);

  if (didError) {
    return <p>ZDR endpoint data could not be retrieved at this time.</p>;
  }

  if (endpoints === null) {
    return <div className="bg-muted h-40 w-full animate-pulse rounded-lg" />;
  }

  const query = search.trim().toLowerCase();
  const groups = new Map();
  for (const endpoint of endpoints) {
    const { model_id, model_name, tag, provider_name } = endpoint;
    if (query && ![model_id, model_name, tag, provider_name].some((value) => value.toLowerCase().includes(query))) {
      continue;
    }
    if (!groups.has(model_id)) groups.set(model_id, []);
    groups.get(model_id).push(endpoint);
  }

  return (
    <>
      <input
        type="search"
        aria-label="Filter endpoints by model or provider"
        placeholder="Filter by model or provider"
        className="w-full rounded-lg border border-gray-500/40 bg-transparent px-3 py-2 text-sm"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <table>
        <thead>
          <tr>
            <th style={{ width: "50%" }}>Provider slug</th>
            <th>Implicit caching</th>
            <th>Safety Retention</th>
          </tr>
        </thead>
        {Array.from(groups, ([modelId, rows]) => (
          <tbody key={modelId}>
            <tr>
              <th scope="rowgroup" colSpan={3} style={{ paddingTop: "1rem", overflowWrap: "anywhere" }}>
                <strong>{modelId}</strong>
              </th>
            </tr>
            {rows.map((endpoint) => (
              <tr key={endpoint.tag}>
                <td style={{ minWidth: 0, overflowWrap: "anywhere" }}>{endpoint.tag}</td>
                <td style={{ minWidth: 0 }}>{endpoint.supports_implicit_caching ? "Yes" : "No"}</td>
                <td style={{ minWidth: 0 }}>{endpoint.safety_retention === undefined ? "—" : endpoint.safety_retention ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        ))}
        {groups.size === 0 && <tbody><tr><td colSpan={3}>No matching endpoints.</td></tr></tbody>}
      </table>
    </>
  );
};
