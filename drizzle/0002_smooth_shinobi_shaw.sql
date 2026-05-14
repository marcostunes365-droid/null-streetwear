CREATE TABLE `paymentConfig` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provider` enum('stripe','mercadopago','pagseguro','pix') NOT NULL,
	`enabled` int NOT NULL DEFAULT 0,
	`apiKey` text,
	`apiSecret` text,
	`webhookSecret` text,
	`instructions` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paymentConfig_id` PRIMARY KEY(`id`),
	CONSTRAINT `paymentConfig_provider_unique` UNIQUE(`provider`)
);
