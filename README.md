# Muhammad Abdiel Al Hafiz

**AI Project Manager. AI/ML engineer by training.**

I work on the system around AI output: who owns it, how it is evaluated, where a human reviews it, and what is allowed to ship.

`AI draft → engineer review → evaluation gate → human decision → ship`

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/github-readme/evaluation-loop-mobile-dark.gif">
  <source media="(max-width: 600px)" srcset="./assets/github-readme/evaluation-loop-mobile-light.gif">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/github-readme/evaluation-loop-dark.gif">
  <img src="./assets/github-readme/evaluation-loop-light.gif" width="960" alt="Three AI outputs move through engineer review and an evaluation gate. Two pass and ship. One is rejected. The decision owner remains human.">
</picture>

## Selected systems

### AWAM

Accessible Wisdom for Law & Advocacy Matters turns everyday Indonesian legal questions into language the source documents can retrieve. It searches for initial context, reformulates the question, then searches again before reranking the evidence.

The implementation is public. Its original research scores remain labeled as historical because the current architecture has changed.

[Repository](https://github.com/dlzcods/awam) · [Live product](https://ask-awam.vercel.app/) · [Published research](https://acsit.org/index.php/jiite/article/view/113)

### When two LLM judges disagreed

I tested 150 IELTS-like essays with two LLM judges across five independent runs. The useful result was not a winning model, but a deployment rule: do not mix models within one cohort, and route unstable judgments to a person.

[Research repository](https://github.com/dlzcods/llm-awe-reliability-fairness) · [Visual report](https://dlzcods.github.io/llm-awe-reliability-fairness/scrolly-report.html)

### Know Your Sight

I fine tuned and evaluated the four-class retinal model inside Jaya Koding's browser-based screening prototype. It reached 90.64% held-out accuracy, while 80.33% glaucoma recall exposed what the average concealed. The project won three competition placements, but it is not a claim of clinical validation.

[Repository](https://github.com/dlzcods/eye-disease-classification) · [Live product](https://know-your-sight.vercel.app/) · [Grad-CAM note](https://dev.to/dlzcods/how-grad-cam-helped-me-explain-alzheimers-predictions-14n3)

## Operating rules

1. **No unmeasured claims.** Evaluation should match the cost of failure.
2. **Human ownership stays explicit.** A model can produce output. A person owns the decision.
3. **Architecture follows risk.** Sometimes the right AI system deliberately excludes GenAI.

## Contact

[Portfolio](https://abdiel.works/) · [LinkedIn](https://www.linkedin.com/in/muhammad-abdiel-al-hafiz/) · [Email](mailto:hafd324@gmail.com)
