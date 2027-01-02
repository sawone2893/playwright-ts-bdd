import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export class HomePage extends BasePage {
  private readonly heroHeading = '#slider h1:visible';
  private readonly heroDescription = '#slider h2:visible';
  private readonly categorySection = '#accordian';
  private readonly brandsSection = '.brands_products';
  private readonly featuredProductsSection = '.features_items';
  private readonly recommendedItemsSection = '.recommended_items';
  private readonly subscriptionEmailInput = '#susbscribe_email';
  private readonly subscriptionButton = '#subscribe';
  private readonly subscriptionHeading = 'footer h2';
  private readonly subscriptionSuccessMessage = '.alert-success';
  private readonly scrollUpButton = '#scrollUp';

  constructor(holder: PageHolder) {
    super(holder);
  }

  async openHomePage(): Promise<void> {
    await this.goto(config.signupBaseUrl);
  }

  async verifyHeroContent(): Promise<void> {
    await this.expectToHaveText(this.heroHeading, 'AutomationExercise');
    await this.expectToHaveText(
      this.heroDescription,
      'Full-Fledged practice website for Automation Engineers',
    );
  }

  async verifyShoppingSections(): Promise<void> {
    await this.expectToBeVisible(this.categorySection);
    await this.expectToBeVisible(this.brandsSection);
    await this.expectToBeVisible(this.featuredProductsSection);
  }

  async verifySubscriptionVisible(): Promise<void> {
    await this.scrollToElement(this.subscriptionEmailInput);
    await this.expectToHaveText(this.subscriptionHeading, 'Subscription');
    await this.expectToBeVisible(this.subscriptionEmailInput);
  }

  async subscribe(email: string): Promise<void> {
    await this.verifySubscriptionVisible();
    await this.write(this.subscriptionEmailInput, email);
    await this.click(this.subscriptionButton);
  }

  async verifySubscriptionSuccess(): Promise<void> {
    await this.expectToContainText(
      this.subscriptionSuccessMessage,
      'You have been successfully subscribed!',
    );
  }

  async openTestCasesPage(): Promise<void> {
    await this.click('header a[href="/test_cases"]');
  }

  async openContactUsPage(): Promise<void> {
    await this.click('header a[href="/contact_us"]');
  }

  async openFirstProductDetails(): Promise<void> {
    await this.click('a[href="/product_details/1"]');
  }

  async verifyTestCasesPage(): Promise<void> {
    await this.expectToContainText('h2.title', 'Test Cases');
    await this.expectToContainText('body', 'Test Case 26');
  }

  async openRecommendedItems(): Promise<void> {
    await this.scrollToElement(this.recommendedItemsSection);
    const sectionText = (await this.getText(this.recommendedItemsSection)).toLowerCase();
    if (!sectionText.includes('recommended items')) {
      throw new Error(`Expected recommended items section, received "${sectionText}".`);
    }
  }

  async addRecommendedProductToCart(productName: string): Promise<void> {
    await this.clickFirstChildInTextMatchedContainer(
      `${this.recommendedItemsSection} .product-image-wrapper`,
      productName,
      '.add-to-cart',
    );
    await this.click("button:has-text('Continue Shopping')");
  }

  async scrollToSubscription(): Promise<void> {
    await this.verifySubscriptionVisible();
  }

  async scrollUpUsingArrow(): Promise<void> {
    await this.click(this.scrollUpButton);
    await this.waitForPageScrollToTop();
  }

  async verifyPageIsScrolledToTop(): Promise<void> {
    const scrollPosition = await this.getVerticalScrollPosition();
    if (scrollPosition >= 10) {
      throw new Error(
        `Expected page to be scrolled to the top, but scrollY was ${scrollPosition}.`,
      );
    }
    await this.verifyHeroContent();
  }
}
