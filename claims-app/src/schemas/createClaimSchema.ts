import * as yup from "yup";

export const createClaimSchema = yup.object({
    policyNumber: yup
        .string()
        .required("Policy number is required")
        .min(3, "Policy number must be at least 3 characters"),

    holder: yup
        .string()
        .required("Holder name is required")
        .min(2, "Holder name must be at least 2 characters"),

    insuredItem: yup
        .string()
        .required("Insured item is required")
        .min(2, "Insured item must be at least 2 characters"),

    amount: yup
        .string()
        .required("Claim amount is required")
        .test(
            "is-positive-number",
            "Amount must be a positive number",
            (value) => {
                if (!value) return false;
                const num = parseFloat(value);
                return !isNaN(num) && num > 0;
            }
        )
        .test(
            "valid-decimal",
            "Amount must have at most 2 decimal places",
            (value) => {
                if (!value) return true;
                const decimalRegex = /^\d+(\.\d{0,2})?$/;
                return decimalRegex.test(value);
            }
        ),

    processingFee: yup
        .string()
        .required("Processing fee is required")
        .test(
            "is-positive-number",
            "Processing fee must be a positive number",
            (value) => {
                if (!value) return false;
                const num = parseFloat(value);
                return !isNaN(num) && num >= 0;
            }
        )
        .test(
            "valid-decimal",
            "Processing fee must have at most 2 decimal places",
            (value) => {
                if (!value) return true;
                const decimalRegex = /^\d+(\.\d{0,2})?$/;
                return decimalRegex.test(value);
            }
        ),

    incidentDate: yup
        .string()
        .required("Incident date is required")
        .test("valid-date", "Invalid date", (value) => {
            if (!value) return false;
            const date = new Date(value);
            return !isNaN(date.getTime());
        })
        .test("not-future", "Date cannot be in the future", (value) => {
            if (!value) return true;
            const date = new Date(value);
            const today = new Date();
            today.setHours(23, 59, 59, 999); // End of today
            return date <= today;
        })
        .test(
            "not-too-old",
            "Date cannot be more than 6 months ago",
            (value) => {
                if (!value) return true;
                const date = new Date(value);
                const sixMonthsAgo = new Date();
                sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
                return date >= sixMonthsAgo;
            }
        ),

    description: yup
        .string()
        .required("Description is required")
        .min(10, "Description must be at least 10 characters")
        .max(1000, "Description must be at most 1000 characters"),
});

export type CreateClaimFormData = yup.InferType<typeof createClaimSchema>;
