import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { TEMPLATES_SEED } from "./seed-templates.js";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.CMS_ADMIN_EMAIL || "admin@idap.local";
  const password = process.env.CMS_ADMIN_PASSWORD || "admin123456";
  const name = process.env.CMS_ADMIN_NAME || "Administrador IDAP";

  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.create({
      data: { name, email, passwordHash, role: "admin", active: true },
    });
    console.log(`Seeded admin user: ${email}`);
  } else {
    console.log("Users already exist — skipping admin seed");
  }

  for (const tpl of TEMPLATES_SEED) {
    await prisma.template.upsert({
      where: { slug: tpl.slug },
      create: tpl,
      update: {
        name: tpl.name,
        description: tpl.description,
        grapesjsJson: tpl.grapesjsJson,
        html: tpl.html,
        css: tpl.css,
      },
    });
  }
  console.log(`Seeded ${TEMPLATES_SEED.length} templates`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
