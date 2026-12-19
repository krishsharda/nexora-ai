export const MIN_JD = 50;
export const MAX_JD = 15000;

export function sampleJobDescription() {
  return fetch("/samples/job_description.txt").then((r) => r.text());
}
