# Customer Relationship Management (CRM) System — API Load Testing

![API Load Test](https://github.com/Zainab476/Customer-Relationship-Management-System-api-loadtest/actions/workflows/loadtest.yml/badge.svg)

Automated performance verification and baseline load testing for a **FastAPI** CRM backend using **k6** and **GitHub Actions**.

## Overview

Every push and pull request to `main` automatically spins up the FastAPI backend in CI, installs `k6`, and executes baseline load tests against the API endpoints to catch performance regressions early.

## Project Structure

```text
├── .github/workflows/
│   └── loadtest.yml              # GitHub Actions CI/CD load test workflow
├── app/
│   ├── backend/                  # FastAPI application, core config, and routes
│   └── frontend/                 # React/TypeScript frontend source
└── loadtest/
    └── customers-baseline.js     # k6 baseline load test script
