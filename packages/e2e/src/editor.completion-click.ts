import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-click'

export const test: Test = async ({ Command, Editor, EditorCompletion, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-click')
  await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, ' ')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright has no typed Workspace.setUri
  await Command.execute('Workspace.setUri', tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)

  // act
  await Editor.openCompletion()

  // assert
  const completions = Locator('.EditorCompletion')
  await expect(completions).toBeVisible()
  const items = Locator('.EditorCompletionItem')
  await expect(items).toHaveCount(1)
  await expect(items).toHaveText('test')

  // act
  await EditorCompletion.selectIndex(0)

  // assert
  const token = Locator('.Token.Unknown')
  await expect(token).toHaveText('test ')
}
