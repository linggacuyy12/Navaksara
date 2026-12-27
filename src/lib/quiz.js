/**
* Validate a quiz answer against the server-side answer bank.
* Correct answers are never shipped in client bundles.
*/
export async function checkQuizAnswer(payload) {
	const response = await fetch("/api/quiz/check", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload)
	});
	if (!response.ok) {
		const body = await response.json().catch(() => ({}));
		throw new Error(body.error ?? `Quiz validation failed (${response.status})`);
	}
	return await response.json();
}
