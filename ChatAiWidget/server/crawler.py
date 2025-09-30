#!/usr/bin/env python3
import sys
import json
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
import time
from typing import List, Dict, Set

def is_valid_url(url: str, base_domain: str) -> bool:
    """Check if URL is valid and belongs to the same domain"""
    try:
        parsed = urlparse(url)
        parsed_base = urlparse(base_domain)
        return (
            parsed.scheme in ['http', 'https'] and
            parsed.netloc == parsed_base.netloc and
            not url.endswith(('.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip', '.rar'))
        )
    except:
        return False

def extract_text_content(soup: BeautifulSoup) -> str:
    """Extract meaningful text content from HTML"""
    # Remove script and style elements
    for script in soup(["script", "style", "nav", "footer", "header"]):
        script.decompose()
    
    # Get text content
    text = soup.get_text()
    
    # Clean up text
    lines = (line.strip() for line in text.splitlines())
    chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
    text = ' '.join(chunk for chunk in chunks if chunk)
    
    return text

def crawl_website(start_url: str, max_depth: int = 2, max_pages: int = 50) -> List[Dict]:
    """Crawl website and extract content"""
    visited: Set[str] = set()
    to_visit: List[tuple] = [(start_url, 0)]  # (url, depth)
    results: List[Dict] = []
    
    session = requests.Session()
    session.headers.update({
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    })
    
    base_domain = start_url
    
    while to_visit and len(results) < max_pages:
        current_url, depth = to_visit.pop(0)
        
        if current_url in visited or depth > max_depth:
            continue
            
        visited.add(current_url)
        
        try:
            print(f"Crawling: {current_url} (depth: {depth})", file=sys.stderr)
            
            response = session.get(current_url, timeout=10)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Extract page information
            title = soup.title.string.strip() if soup.title and soup.title.string else ""
            content = extract_text_content(soup)
            
            if content.strip():  # Only add if there's actual content
                results.append({
                    'url': current_url,
                    'title': title,
                    'content': content[:10000],  # Limit content length
                    'metadata': {
                        'status_code': response.status_code,
                        'content_type': response.headers.get('content-type', ''),
                        'depth': depth
                    }
                })
            
            # Find links for next level crawling
            if depth < max_depth:
                for link in soup.find_all('a', href=True):
                    next_url = urljoin(current_url, link['href'])
                    if is_valid_url(next_url, base_domain) and next_url not in visited:
                        to_visit.append((next_url, depth + 1))
            
            # Be respectful - small delay between requests
            time.sleep(0.5)
            
        except Exception as e:
            print(f"Error crawling {current_url}: {str(e)}", file=sys.stderr)
            continue
    
    return results

def main():
    if len(sys.argv) != 3:
        print("Usage: python crawler.py <url> <max_depth>", file=sys.stderr)
        sys.exit(1)
    
    url = sys.argv[1]
    max_depth = int(sys.argv[2])
    
    try:
        results = crawl_website(url, max_depth)
        print(json.dumps(results, ensure_ascii=False, indent=2))
    except Exception as e:
        print(f"Crawling failed: {str(e)}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
