import Link from "next/link";
import { Button } from "@/components/atoms";
import { RequestedPath } from "@/components/molecules";
import { SiteSearchButton } from "@/components/organisms/site-search-button";
import { StatusLayout } from "@/components/templates/status-layout";
import { PRIMARY_NAV } from "@/config/navigation";
import { SiteFrame } from "./(site)/site-frame";

/** Renders outside the (site) layout, so it brings the site's frame. */
export default function NotFound() {
  return (
    <SiteFrame>
      <StatusLayout
        title="This page doesn't exist"
        description={
          <>
            Nothing lives at <RequestedPath /> (error 404). The link may be out
            of date, or the address mistyped.
          </>
        }
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/">Go to the home page</Link>
            </Button>
            <SiteSearchButton />
          </>
        }
      >
        <section aria-labelledby="destinations-title">
          <h2
            id="destinations-title"
            className="type-title text-[2.25rem] leading-tight"
          >
            Where to go instead
          </h2>
          <ul className="border-border mt-6 border-t">
            {PRIMARY_NAV.map((item) => (
              <li key={item.href} className="border-border border-b">
                <Link
                  href={item.href}
                  className="sweep group -mx-3 grid gap-x-10 gap-y-0.5 px-3 py-5 md:grid-cols-[11rem_minmax(0,1fr)] md:items-baseline"
                >
                  <span className="type-title group-hover:text-lamp-soft text-[1.75rem] leading-tight transition-colors">
                    {item.label}
                  </span>
                  <span className="text-muted-foreground">{item.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </StatusLayout>
    </SiteFrame>
  );
}
