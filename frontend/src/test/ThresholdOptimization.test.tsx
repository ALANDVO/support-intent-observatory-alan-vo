import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ThresholdOptimization from "../components/ThresholdOptimization";
import { api } from "../api/client";

describe("ThresholdOptimization Component", () => {
  it("fetches active model and runs threshold optimization", async () => {
    vi.spyOn(api, "listModels").mockResolvedValueOnce([
      { id: "model-1", name: "Test Model", version: 1, status: "ready", accuracy: 0.85, is_active: true, hyperparameters: {}, dataset_id: "ds-1", created_at: "2024-01-01T00:00:00Z" },
    ]);
    vi.spyOn(api, "optimizeThresholds").mockResolvedValueOnce({
      optimal_confidence_threshold: 0.725,
      optimal_margin_threshold: 0.15,
      expected_auto_routed_rate: 0.68,
      expected_auto_routed_accuracy: 0.91,
      expected_review_queue_rate: 0.32,
      threshold_curve: [
        { confidence_threshold: 0.725, margin_threshold: 0.15, auto_routed_rate: 0.68, auto_routed_accuracy: 0.91, review_queue_rate: 0.32, score: 0.619 },
        { confidence_threshold: 0.75, margin_threshold: 0.15, auto_routed_rate: 0.62, auto_routed_accuracy: 0.92, review_queue_rate: 0.38, score: 0.570 },
      ],
    });

    render(<ThresholdOptimization />);

    await waitFor(() => {
      const button = screen.getByRole("button", { name: /Optimize Thresholds/i });
      expect(button).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Optimize Thresholds/i }));

    await waitFor(() => {
      expect(screen.getByText("Optimal Confidence Threshold")).toBeInTheDocument();
      expect(screen.getByText("Optimal Margin Threshold")).toBeInTheDocument();
      expect(screen.getByText("Expected Auto-Route Rate")).toBeInTheDocument();
      expect(screen.getByText("Expected Auto-Route Accuracy")).toBeInTheDocument();
      expect(screen.getByText("Expected Review Queue Rate")).toBeInTheDocument();
    });
  });

  it("shows message when no model is available", async () => {
    vi.spyOn(api, "listModels").mockResolvedValueOnce([]);

    render(<ThresholdOptimization />);

    await waitFor(() => {
      expect(screen.getByText("No trained model found. Train a model first in the Datasets & Training tab.")).toBeInTheDocument();
    });
  });

  it("clear button resets target auto-route rate to empty state", async () => {
    vi.spyOn(api, "listModels").mockResolvedValueOnce([
      { id: "model-1", name: "Test Model", version: 1, status: "ready", accuracy: 0.85, is_active: true, hyperparameters: {}, dataset_id: "ds-1", created_at: "2024-01-01T00:00:00Z" },
    ]);
    vi.spyOn(api, "optimizeThresholds").mockResolvedValueOnce({
      optimal_confidence_threshold: 0.725,
      optimal_margin_threshold: 0.15,
      expected_auto_routed_rate: 0.68,
      expected_auto_routed_accuracy: 0.91,
      expected_review_queue_rate: 0.32,
      threshold_curve: [
        { confidence_threshold: 0.725, margin_threshold: 0.15, auto_routed_rate: 0.68, auto_routed_accuracy: 0.91, review_queue_rate: 0.32, score: 0.619 },
        { confidence_threshold: 0.75, margin_threshold: 0.15, auto_routed_rate: 0.62, auto_routed_accuracy: 0.92, review_queue_rate: 0.38, score: 0.570 },
      ],
    });

    render(<ThresholdOptimization />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Optimize Thresholds/i })).toBeInTheDocument();
    });

    // Enter a target auto-route rate value
    const rateInput = screen.getByRole("textbox", { name: /Target Auto-Route Rate/i });
    fireEvent.change(rateInput, { target: { value: "0.75" } });

    // Verify the Clear button is now visible
    const clearButton = screen.getByRole("button", { name: /Clear/ });
    expect(clearButton).toBeInTheDocument();

    // Click the Clear button
    fireEvent.click(clearButton);

    // Wait for the input to have an empty value attribute
    await waitFor(() => expect(rateInput).toHaveAttribute("value", ""));
  });

  it("types '0' correctly sets target auto-route rate and clear resets it", async () => {
    vi.spyOn(api, "listModels").mockResolvedValueOnce([
      { id: "model-1", name: "Test Model", version: 1, status: "ready", accuracy: 0.85, is_active: true, hyperparameters: {}, dataset_id: "ds-1", created_at: "2024-01-01T00:00:00Z" },
    ]);
    vi.spyOn(api, "optimizeThresholds").mockResolvedValueOnce({
      optimal_confidence_threshold: 0.725,
      optimal_margin_threshold: 0.15,
      expected_auto_routed_rate: 0.68,
      expected_auto_routed_accuracy: 0.91,
      expected_review_queue_rate: 0.32,
      threshold_curve: [],
    });

    render(<ThresholdOptimization />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Optimize Thresholds/i })).toBeInTheDocument();
    });

    // Enter "0" as the target auto-route rate
    const rateInput = screen.getByRole("textbox", { name: /Target Auto-Route Rate/i });
    fireEvent.change(rateInput, { target: { value: "0" } });

    // The input value attribute should be "0"
    await waitFor(() => expect(rateInput).toHaveAttribute("value", "0"));

    // Clicking Clear should reset it to empty state
    const clearButton = screen.getByRole("button", { name: /Clear/ });
    expect(clearButton).toBeInTheDocument();
    fireEvent.click(clearButton);

    // After Clear, input value attribute should be empty
    await waitFor(() => expect(rateInput).toHaveAttribute("value", ""));
  });
});
