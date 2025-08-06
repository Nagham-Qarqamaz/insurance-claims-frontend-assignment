import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import type { CreateClaimPayload } from "../types";
import { useDebounce } from "../hooks/useDebounce";
import {
    useCreateClaimMutation,
    usePolicyQuery,
} from "../queries/claimsQueries";
import {
    createClaimSchema,
    type CreateClaimFormData,
} from "../schemas/createClaimSchema";
import axios from "axios";

const CreateClaim: React.FC = () => {
    const navigate = useNavigate();
    const [submitMessage, setSubmitMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);
    const [holderAutoFilled, setHolderAutoFilled] = useState(false);

    // React Hook Form setup
    const {
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
        trigger,
    } = useForm<CreateClaimFormData>({
        resolver: yupResolver(createClaimSchema),
        mode: "onChange",
        defaultValues: {
            policyNumber: "",
            holder: "",
            insuredItem: "",
            amount: "",
            description: "",
            incidentDate: "",
            processingFee: "",
        },
    });

    // Watch policy number for auto lookup
    const policyNumber = watch("policyNumber");
    const debouncedPolicyNumber = useDebounce(policyNumber, 500);

    // React Query hooks
    const createClaimMutation = useCreateClaimMutation();
    const { data: policies = [], isFetching: isPolicyLoading } = usePolicyQuery(
        debouncedPolicyNumber,
        debouncedPolicyNumber.length >= 3
    );

    // Auto-lookup policy holder when policies data changes
    useEffect(() => {
        if (policies.length > 0 && debouncedPolicyNumber) {
            // Only fill if there's exactly one policy with the exact match
            const exactMatch = policies.filter(
                (policy) => policy.number === debouncedPolicyNumber
            );

            if (exactMatch.length === 1) {
                setValue("holder", exactMatch[0].holder);
                setHolderAutoFilled(true);
                trigger("policyNumber"); // Re-validate policy number field
            } else {
                // No exact match or multiple matches - don't fill
                setHolderAutoFilled(false);
            }
        } else {
            setHolderAutoFilled(false);
        }
    }, [policies, debouncedPolicyNumber, setValue, trigger]);

    // Helper functions
    const formatCurrencyInput = (value: string): string => {
        // Remove all non-numeric characters except decimal point
        let cleaned = value.replace(/[^\d.]/g, "");

        // Ensure only one decimal point
        const parts = cleaned.split(".");
        if (parts.length > 2) {
            cleaned = parts[0] + "." + parts.slice(1).join("");
        }

        // Limit to 2 decimal places
        if (parts[1] && parts[1].length > 2) {
            cleaned = parts[0] + "." + parts[1].substring(0, 2);
        }

        return cleaned;
    };

    const formatCurrencyForBackend = (value: string): string => {
        const num = parseFloat(value);
        return isNaN(num) ? "0.00" : num.toFixed(2);
    };

    const onSubmit = (data: CreateClaimFormData) => {
        setSubmitMessage(null);

        // Format the data for the backend
        const backendPayload: CreateClaimPayload = {
            ...data,
            amount: formatCurrencyForBackend(data.amount),
            processingFee: formatCurrencyForBackend(data.processingFee),
            insuredName: data.holder, // Add the required field
        };

        createClaimMutation.mutate(backendPayload, {
            onSuccess: () => {
                setSubmitMessage({
                    type: "success",
                    text: "Claim created successfully!",
                });

                // Navigate after a short delay to show the success message
                setTimeout(() => {
                    navigate("/?created=true");
                }, 1500);
            },
            onError: (err: unknown) => {
                let errorMessage = "Failed to create claim. Please try again.";

                if (axios.isAxiosError(err)) {
                    errorMessage =
                        err.response?.data?.message ||
                        err.message ||
                        errorMessage;
                } else if (err instanceof Error) {
                    errorMessage = err.message;
                }

                setSubmitMessage({ type: "error", text: errorMessage });
            },
        });
    };

    const getInputClasses = (fieldName: keyof CreateClaimFormData) => {
        const hasError = errors[fieldName];
        return `block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm ${
            hasError
                ? "border-red-300 focus:ring-red-500 focus:border-red-500"
                : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
        } focus:outline-none focus:ring-1`;
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white shadow-sm rounded-lg border p-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                        Create New Claim
                    </h2>
                    <p className="text-gray-600">Submit your insurance claim</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Policy Number *
                            </label>
                            <div className="relative">
                                <Controller
                                    name="policyNumber"
                                    control={control}
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            onChange={(e) => {
                                                field.onChange(e.target.value);
                                                setHolderAutoFilled(false);
                                                setValue("holder", "");
                                            }}
                                            className={getInputClasses(
                                                "policyNumber"
                                            )}
                                            placeholder="e.g., TL-12345"
                                        />
                                    )}
                                />
                                {isPolicyLoading && (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                                    </div>
                                )}
                            </div>
                            {errors.policyNumber && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.policyNumber.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Holder Name *
                            </label>
                            <Controller
                                name="holder"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        type="text"
                                        onChange={(e) => {
                                            field.onChange(e.target.value);
                                            setHolderAutoFilled(false);
                                        }}
                                        className={`${getInputClasses(
                                            "holder"
                                        )} ${
                                            holderAutoFilled
                                                ? "ring-2 ring-green-500 bg-green-50"
                                                : ""
                                        }`}
                                        placeholder="Policy holder's name"
                                    />
                                )}
                            />
                            {holderAutoFilled && (
                                <p className="mt-1 text-sm text-green-600">
                                    ✓ Auto-filled from policy
                                </p>
                            )}
                            {errors.holder && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.holder.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Insured Item *
                        </label>
                        <Controller
                            name="insuredItem"
                            control={control}
                            render={({ field }) => (
                                <input
                                    {...field}
                                    type="text"
                                    className={getInputClasses("insuredItem")}
                                    placeholder="Item covered by the policy"
                                />
                            )}
                        />
                        {errors.insuredItem && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.insuredItem.message}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Claim Amount *
                            </label>
                            <Controller
                                name="amount"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        type="text"
                                        onChange={(e) => {
                                            const formatted =
                                                formatCurrencyInput(
                                                    e.target.value
                                                );
                                            field.onChange(formatted);
                                        }}
                                        onBlur={(e) => {
                                            if (e.target.value) {
                                                const formatted =
                                                    formatCurrencyForBackend(
                                                        e.target.value
                                                    );
                                                field.onChange(formatted);
                                            }
                                            field.onBlur();
                                        }}
                                        className={getInputClasses("amount")}
                                        placeholder="0.00"
                                    />
                                )}
                            />
                            {errors.amount && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.amount.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Processing Fee *
                            </label>
                            <Controller
                                name="processingFee"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        type="text"
                                        onChange={(e) => {
                                            const formatted =
                                                formatCurrencyInput(
                                                    e.target.value
                                                );
                                            field.onChange(formatted);
                                        }}
                                        onBlur={(e) => {
                                            if (e.target.value) {
                                                const formatted =
                                                    formatCurrencyForBackend(
                                                        e.target.value
                                                    );
                                                field.onChange(formatted);
                                            }
                                            field.onBlur();
                                        }}
                                        className={getInputClasses(
                                            "processingFee"
                                        )}
                                        placeholder="0.00"
                                    />
                                )}
                            />
                            {errors.processingFee && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.processingFee.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Incident Date *
                        </label>
                        <Controller
                            name="incidentDate"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    selected={
                                        field.value
                                            ? new Date(field.value)
                                            : null
                                    }
                                    onChange={(date) => {
                                        if (date) {
                                            const formattedDate = `${date.getFullYear()}-${String(
                                                date.getMonth() + 1
                                            ).padStart(2, "0")}-${String(
                                                date.getDate()
                                            ).padStart(2, "0")}`;
                                            field.onChange(formattedDate);
                                        } else {
                                            field.onChange("");
                                        }
                                    }}
                                    maxDate={new Date()}
                                    minDate={
                                        new Date(
                                            new Date().setMonth(
                                                new Date().getMonth() - 6
                                            ) +
                                                24 * 60 * 60 * 1000 // Adding one day in milliseconds
                                        )
                                    }
                                    className={getInputClasses("incidentDate")}
                                    placeholderText="Select incident date"
                                    dateFormat="yyyy-MM-dd"
                                />
                            )}
                        />
                        {errors.incidentDate && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.incidentDate.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description *
                        </label>
                        <Controller
                            name="description"
                            control={control}
                            render={({ field }) => (
                                <textarea
                                    {...field}
                                    rows={4}
                                    className={getInputClasses("description")}
                                    placeholder="Describe the incident and claim details"
                                />
                            )}
                        />
                        {errors.description && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.description.message}
                            </p>
                        )}
                    </div>

                    <div className="pt-6">
                        {submitMessage && (
                            <div
                                className={`mb-4 p-3 rounded-md ${
                                    submitMessage.type === "success"
                                        ? "bg-green-50 border border-green-200 text-green-800"
                                        : "bg-red-50 border border-red-200 text-red-800"
                                }`}
                            >
                                {submitMessage.text}
                            </div>
                        )}
                        <button
                            type="submit"
                            disabled={createClaimMutation.isPending}
                            className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                            {createClaimMutation.isPending ? (
                                <span className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                                    Creating...
                                </span>
                            ) : (
                                "Create Claim"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateClaim;
