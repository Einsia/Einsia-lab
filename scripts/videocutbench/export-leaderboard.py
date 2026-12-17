"""Run with python3 on stdin from the Neon evaluator directory. Prints the public score snapshot."""

from collections import Counter, defaultdict
from datetime import datetime, timezone
import json
from statistics import mean

from core.paths import ACTIVE_FAMILIES, ALL_SYSTEMS, REPORTS_DIR, SCORES_DIR, load_matrix, read_json
from core.scoring_base import round2


def main():
    tasks = load_matrix()
    counts = Counter(task["family"] for task in tasks.values())
    if len(tasks) != 225 or set(counts) != set(ACTIVE_FAMILIES):
        raise ValueError("Expected the 225-task, nine-family release")

    report = read_json(REPORTS_DIR / "master_status.json")
    official = {row["system"]: row for row in report["leaderboard"]}
    complete = []
    for system in ALL_SYSTEMS:
        scores = defaultdict(list)
        for task_id, task in tasks.items():
            family = task["family"]
            path = SCORES_DIR / family / task_id / f"{system}.json"
            if not path.exists():
                break
            receipt = read_json(path)
            if receipt["status"] not in {"scored", "terminal_zero"}:
                break
            value = receipt["score"]
            if (receipt["task_id"], receipt["family"], receipt["system"]) != (task_id, family, system):
                raise ValueError(f"Mismatched identity in {path}")
            if type(value) not in (float, int) or not 0 <= value <= 100:
                raise ValueError(f"Invalid score in {path}")
            if receipt["status"] == "terminal_zero" and value != 0:
                raise ValueError(f"Invalid terminal score in {path}")
            scores[family].append(value)
        else:
            by_family = {f: round2(mean(scores[f])) for f in ACTIVE_FAMILIES}
            macro = round2(mean(by_family.values()))
            if by_family != official[system]["by_family"] or macro != official[system]["macro_mean"]:
                raise ValueError(f"Master report and receipts disagree for {system}")
            complete.append({"system": system, "macro": macro, "scores": by_family})

    if not complete:
        raise ValueError("No complete system in this release")
    complete.sort(key=lambda row: (-row["macro"], row["system"]))
    print(json.dumps({
        "verifiedOn": datetime.now(timezone.utc).date().isoformat(),
        "tasks": len(tasks),
        "families": dict(sorted(counts.items())),
        "systems": complete,
    }, indent=2))


if __name__ == "__main__":
    main()
