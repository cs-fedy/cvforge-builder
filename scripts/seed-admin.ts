import { config } from "dotenv";
import { db } from "../db";
import { profiles } from "../db/schema";
import { createAdminClient } from "../lib/supabase/server";

config();

async function seedAdmin() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@cvforge.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";

    console.log("Creating admin user...");
    console.log("Email:", adminEmail);

    const adminClient = await createAdminClient();

    const { data: existingUsers, error: listError } =
      await adminClient.auth.admin.listUsers();

    if (listError) {
      console.error("Error checking existing users:", listError);
      process.exit(1);
    }

    const existingAdmin = existingUsers.users.find(
      (user) => user.email === adminEmail
    );

    if (existingAdmin) {
      console.log("Admin user already exists. Updating role...");

      const { error: updateError } =
        await adminClient.auth.admin.updateUserById(existingAdmin.id, {
          app_metadata: {
            role: "admin",
          },
        });

      if (updateError) {
        console.error("Error updating user role:", updateError);
        process.exit(1);
      }

      console.log("✅ Admin user role updated successfully!");
      console.log("User ID:", existingAdmin.id);

      // Check if profile exists and create/update it
      console.log("Checking admin profile...");
      try {
        const existingProfile = await db.query.profiles.findFirst({
          where: (profiles, { eq }) => eq(profiles.id, existingAdmin.id),
        });

        if (!existingProfile) {
          await db.insert(profiles).values({
            id: existingAdmin.id,
            email: adminEmail,
            fullName: "Admin User",
            role: "admin",
          });
          console.log("✅ Admin profile created successfully!");
        } else {
          console.log("✅ Admin profile already exists!");
        }
      } catch (profileError) {
        console.error("Error handling admin profile:", profileError);
      }

      return;
    }

    const { data, error } = await adminClient.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      app_metadata: {
        role: "admin",
      },
      user_metadata: {
        full_name: "Admin User",
      },
    });

    if (error) {
      console.error("Error creating admin user:", error);
      process.exit(1);
    }

    console.log("✅ Admin user created successfully!");
    console.log("User ID:", data.user.id);
    console.log("Email:", data.user.email);
    console.log("Role:", data.user.app_metadata?.role);

    // Create profile record
    console.log("Creating admin profile...");
    try {
      await db.insert(profiles).values({
        id: data.user.id,
        email: adminEmail,
        fullName: "Admin User",
        role: "admin",
      });
      console.log("✅ Admin profile created successfully!");
    } catch (profileError) {
      console.error("Error creating admin profile:", profileError);
      // Don't exit here as the auth user was created successfully
    }

    console.log("You can now login to the admin dashboard at /admin");
    console.log("Email:", adminEmail);
    console.log("Password:", adminPassword);
  } catch (error) {
    console.error("Unexpected error:", error);
    process.exit(1);
  }
}

seedAdmin();
