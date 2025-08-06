import axios from "axios";

const API_BASE_URL = "http://localhost:8001/api/v1";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export const claimsApi = {
    getClaims: jest.fn(),
    getClaim: jest.fn(),
    getPolicy: jest.fn(),
    createClaim: jest.fn(),
};

export const getClaims = claimsApi.getClaims;
export const getClaim = claimsApi.getClaim;
export const getPolicy = claimsApi.getPolicy;
export const createClaim = claimsApi.createClaim;

export { api };
