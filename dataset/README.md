# Dataset: Fake Reviews Dataset

> **The raw data is not committed to this repository.** This folder only documents the dataset.

## Overview

| | |
|---|---|
| **Title** | Fake Reviews Dataset |
| **Creator** | Joni Salminen |
| **Publisher / Host** | OSF (Open Science Framework), hosted by the Center for Open Science |
| **Dataset URL** | <https://osf.io/tyue9> |
| **Parent project** | *Fake Review Creation & Detection* — <https://osf.io/2axm3> |
| **Created** | 2021-09-15 |
| **Last updated on OSF** | 2025-10-27 |
| **Publication year** | 2021 |
| **Resource type** | Text (project component) |
| **Licence** | [CC BY 4.0 International](https://creativecommons.org/licenses/by/4.0/legalcode) |

## Description

A benchmark corpus for detecting machine-generated product reviews. According to the dataset's metadata, it contains **20k fake reviews and 20k real product reviews**:

- **`OR`** – *Original* reviews (presumably human-written and authentic)
- **`CG`** – *Computer-generated* fake reviews

## File

| File | Format | Size | Rows | Columns |
|---|---|---|---|---|
| `fake_reviews_dataset.csv` | CSV (UTF-8, comma-separated, quoted text) | ~15 MB | 40,432 | 4 |

## 🔧 Setup

1. Open the dataset page: <https://osf.io/tyue9>
2. Download `fake_reviews_dataset.csv` from the OSF Files section.

> **Tip:** Make sure the raw file stays out of version control by adding this to your root `.gitignore`:

```bash
echo "*" > dataset/raw/.gitignore
```
3. Place it in this folder so the final layout looks like this:

```
dataset/
├── README.md                      ← this file
└── raw/
    └── fake_reviews_dataset.csv   ← downloaded locally (ignored by git)
    └── .gitignore
```


For more details, see [dataset_metadata.json](dataset_metadata.json).