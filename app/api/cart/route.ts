import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        // Get cart from cookies
        const cartCookie = request.cookies.get("cart")?.value;
        const cart = cartCookie ? JSON.parse(cartCookie) : [];

        return NextResponse.json(
            {
                message: "Cart fetched successfully",
                cart,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        return NextResponse.json(
            {
                message: "Failed to fetch cart",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { productId, quantity = 1, title, price, image, author, freeShipping } = body;

        // Get existing cart
        const cartCookie = request.cookies.get("cart")?.value;
        let cart = cartCookie ? JSON.parse(cartCookie) : [];

        // Check if product already in cart
        const existingItem = cart.find(
            (item: any) => item.productId === productId
        );

        if (existingItem) {
            // Update quantity
            existingItem.quantity += quantity;
        } else {
            // Add new item
            cart.push({
                productId,
                quantity,
                title,
                price,
                image,
                author,
                freeShipping: freeShipping || false,
            });
        }

        // Save to cookie
        const response = NextResponse.json(
            {
                message: "Product added to cart",
                cart,
                success: true,
            },
            { status: 200 }
        );

        response.cookies.set("cart", JSON.stringify(cart), {
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return response;
    } catch (error: any) {
        return NextResponse.json(
            {
                message: "Failed to add to cart",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { productId, quantity } = body;

        const cartCookie = request.cookies.get("cart")?.value;
        let cart = cartCookie ? JSON.parse(cartCookie) : [];

        // Update quantity
        const item = cart.find((item: any) => item.productId === productId);
        if (item) {
            item.quantity = quantity;
            if (quantity <= 0) {
                cart = cart.filter((item: any) => item.productId !== productId);
            }
        }

        const response = NextResponse.json(
            {
                message: "Cart updated",
                cart,
                success: true,
            },
            { status: 200 }
        );

        response.cookies.set("cart", JSON.stringify(cart), {
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (error: any) {
        return NextResponse.json(
            {
                message: "Failed to update cart",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get("productId");

        const cartCookie = request.cookies.get("cart")?.value;
        let cart = cartCookie ? JSON.parse(cartCookie) : [];

        if (productId) {
            // Remove specific item
            cart = cart.filter((item: any) => item.productId !== productId);
        } else {
            // Clear entire cart if no productId
            cart = [];
        }

        const response = NextResponse.json(
            {
                message: productId ? "Item removed from cart" : "Cart cleared",
                cart,
                success: true,
            },
            { status: 200 }
        );

        response.cookies.set("cart", JSON.stringify(cart), {
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (error: any) {
        return NextResponse.json(
            {
                message: "Failed to delete from cart",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
