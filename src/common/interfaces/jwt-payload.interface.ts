import { Role } from "../../generated/prisma/client";

export interface JWTPayload{
    sub:string,
    email:string,
    role:Role
}