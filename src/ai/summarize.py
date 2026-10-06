"""
TextRank-based extractive summarizer.
Reads a text file and outputs a concise bullet-point summary.
"""
import sys
import re
from collections import Counter

def read_file(filepath: str) -> str:
    with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()

def split_sentences(text: str) -> list:
    text = re.sub(r"\n+", " ", text)
    sentences = re.split(r'(?<=[.!?])\s+', text)
    return [s.strip() for s in sentences if len(s.strip()) > 30]

def tokenize(text: str) -> list:
    words = re.findall(r"\b[a-zA-Z]{3,}\b", text.lower())
    stop = {"the","and","is","in","to","of","a","for","on","with","as","this","that","are","was","were","been","have","has","had","from","by","an","be","or","at","not","but","what","all","each","which","their","will","other","about","many","then","them","these","so","some","her","would","make","like","into","time","has","had","his","how","can","may","its","our","out","if","up","there","she","he","it","no","do","did","just"}
    return [w for w in words if w not in stop]

def similarity(s1: str, s2: str) -> float:
    w1 = Counter(tokenize(s1))
    w2 = Counter(tokenize(s2))
    if not w1 or not w2:
        return 0.0
    common = set(w1.keys()) & set(w2.keys())
    if not common:
        return 0.0
    num = sum(w1[k] + w2[k] for k in common)
    den = sum(w1.values()) + sum(w2.values())
    return num / den

def textrank(sentences: list, damping=0.85, iterations=30) -> dict:
    n = len(sentences)
    if n == 0:
        return {}
    if n == 1:
        return {0: 1.0}
    scores = {i: 1.0 for i in range(n)}
    for _ in range(iterations):
        new_scores = {}
        for i in range(n):
            s = 0.0
            for j in range(n):
                if i != j:
                    s += similarity(sentences[i], sentences[j]) * scores[j]
            new_scores[i] = (1 - damping) + damping * s
        scores = new_scores
    return scores

def summarize(text: str, num_points: int = 5) -> str:
    sentences = split_sentences(text)
    if len(sentences) == 0:
        return "No content available to summarize."
    if len(sentences) <= num_points:
        return "\n".join(f"• {s}" for s in sentences)
    scores = textrank(sentences)
    ranked = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    top_indices = sorted([i for i, _ in ranked[:num_points]])
    return "\n".join(f"• {sentences[i]}" for i in top_indices)

if __name__ == "__main__":
    filepath = sys.argv[1] if len(sys.argv) > 1 else None
    if not filepath:
        print("Error: No file path provided", file=sys.stderr)
        sys.exit(1)
    try:
        text = read_file(filepath)
        print(summarize(text))
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)
